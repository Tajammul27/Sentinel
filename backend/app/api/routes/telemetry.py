import hashlib
import json

from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.database.clickhouse import client

from app.models.api_key import APIKey
from app.models.project import Project
from app.models.user import User
from app.models.alert_rule import AlertRule
from app.models.alert import Alert

from app.schemas.telemetry import LogIngestRequest
from app.schemas.metrics import MetricIngestRequest
from app.schemas.traces import TraceIngestRequest


router = APIRouter(prefix="/ingest", tags=["Telemetry"])



# API KEY VALIDATION
def validate_api_key(
    x_api_key: str = Header(..., alias="X-API-Key"),
    db: Session = Depends(get_db)
):
    key_hash = hashlib.sha256(x_api_key.encode()).hexdigest()

    api_key = db.query(APIKey).filter(
        APIKey.key_hash == key_hash,
        APIKey.is_active == True
    ).first()

    if not api_key:
        raise HTTPException(
            status_code=401,
            detail="Invalid or inactive API key"
        )

    return api_key



# LOG INGESTION
@router.post("/logs")
def ingest_logs(
    data: LogIngestRequest,
    api_key: APIKey = Depends(validate_api_key)
):
    rows = []

    for log in data.logs:
        rows.append([
            api_key.project_id,
            log.timestamp,
            log.level,
            log.message,
            log.service_name,
            json.dumps(log.attributes)
        ])

    client.insert(
        "logs",
        rows,
        column_names=[
            "project_id",
            "timestamp",
            "level",
            "message",
            "service_name",
            "attributes"
        ]
    )

    return {
        "message": "Logs successfully ingested",
        "project_id": api_key.project_id,
        "received": len(rows)
    }



# ALERT RULE EVALUATION
def evaluate_alert_rules(
    project_id: int,
    metrics: list,
    db: Session
):
    rules = db.query(AlertRule).filter(
        AlertRule.project_id == project_id,
        AlertRule.is_active == True
    ).all()

    for metric in metrics:
        for rule in rules:

            if metric.name != rule.metric_name:
                continue

            triggered = {
                ">": metric.value > rule.threshold,
                "<": metric.value < rule.threshold,
                ">=": metric.value >= rule.threshold,
                "<=": metric.value <= rule.threshold
            }.get(rule.operator, False)

            if not triggered:
                continue

            existing_alert = db.query(Alert).filter(
                Alert.rule_id == rule.id,
                Alert.status == "open"
            ).first()

            if existing_alert:
                continue

            alert = Alert(
                rule_id=rule.id,
                project_id=project_id,
                metric_name=metric.name,
                metric_value=metric.value,
                threshold=rule.threshold,
                severity=rule.severity
            )

            db.add(alert)

    db.commit()



# METRIC INGESTION
@router.post("/metrics")
def ingest_metrics(
    data: MetricIngestRequest,
    api_key: APIKey = Depends(validate_api_key),
    db: Session = Depends(get_db)
):
    rows = []

    for metric in data.metrics:
        rows.append([
            api_key.project_id,
            metric.timestamp,
            metric.name,
            metric.value,
            metric.unit,
            metric.service_name,
            json.dumps(metric.attributes)
        ])

    client.insert(
        "metrics",
        rows,
        column_names=[
            "project_id",
            "timestamp",
            "name",
            "value",
            "unit",
            "service_name",
            "attributes"
        ]
    )

    evaluate_alert_rules(
        project_id=api_key.project_id,
        metrics=data.metrics,
        db=db
    )

    return {
        "message": "Metrics successfully ingested",
        "project_id": api_key.project_id,
        "received": len(rows)
    }



# TRACE INGESTION
@router.post("/traces")
def ingest_traces(
    data: TraceIngestRequest,
    api_key: APIKey = Depends(validate_api_key)
):
    rows = []

    for span in data.spans:

        duration_ms = (
            span.end_time - span.start_time
        ).total_seconds() * 1000

        rows.append([
            api_key.project_id,
            span.trace_id,
            span.span_id,
            span.parent_span_id,
            span.name,
            span.service_name,
            span.start_time,
            span.end_time,
            duration_ms,
            span.status,
            json.dumps(span.attributes)
        ])

    client.insert(
        "traces",
        rows,
        column_names=[
            "project_id",
            "trace_id",
            "span_id",
            "parent_span_id",
            "name",
            "service_name",
            "start_time",
            "end_time",
            "duration_ms",
            "status",
            "attributes"
        ]
    )

    return {
        "message": "Traces successfully ingested",
        "project_id": api_key.project_id,
        "received": len(rows)
    }



# PROJECT OWNERSHIP HELPER
def verify_project_ownership(
    project_id: int,
    db: Session,
    current_user: User
):
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.owner_id == current_user.id
    ).first()

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project not found"
        )

    return project



# LOG RETRIEVAL
@router.get("/logs/{project_id}")
def get_logs(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    verify_project_ownership(project_id, db, current_user)

    result = client.query(
        """
        SELECT *
        FROM logs
        WHERE project_id = {project_id: UInt64}
        ORDER BY timestamp DESC
        LIMIT 100
        """,
        parameters={"project_id": project_id}
    )

    return [
        {
            "project_id": row[0],
            "timestamp": row[1],
            "level": row[2],
            "message": row[3],
            "service_name": row[4],
            "attributes": json.loads(row[5])
        }
        for row in result.result_rows
    ]



# METRIC RETRIEVAL
@router.get("/metrics/{project_id}")
def get_metrics(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    verify_project_ownership(project_id, db, current_user)

    result = client.query(
        """
        SELECT *
        FROM metrics
        WHERE project_id = {project_id: UInt64}
        ORDER BY timestamp DESC
        LIMIT 100
        """,
        parameters={"project_id": project_id}
    )

    return [
        {
            "project_id": row[0],
            "timestamp": row[1],
            "name": row[2],
            "value": row[3],
            "unit": row[4],
            "service_name": row[5],
            "attributes": json.loads(row[6])
        }
        for row in result.result_rows
    ]



# TRACE RETRIEVAL
@router.get("/traces/{project_id}")
def get_traces(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    verify_project_ownership(project_id, db, current_user)

    result = client.query(
        """
        SELECT *
        FROM traces
        WHERE project_id = {project_id: UInt64}
        ORDER BY start_time DESC
        LIMIT 100
        """,
        parameters={"project_id": project_id}
    )

    return [
        {
            "project_id": row[0],
            "trace_id": row[1],
            "span_id": row[2],
            "parent_span_id": row[3],
            "name": row[4],
            "service_name": row[5],
            "start_time": row[6],
            "end_time": row[7],
            "duration_ms": row[8],
            "status": row[9],
            "attributes": json.loads(row[10])
        }
        for row in result.result_rows
    ]



# WORKSPACE TELEMETRY OVERVIEW
@router.get("/overview")
def get_telemetry_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    projects = db.query(Project).filter(
        Project.owner_id == current_user.id
    ).all()

    project_ids = [
        project.id for project in projects
    ]

    if not project_ids:
        return {
            "total_projects": 0,
            "total_logs": 0,
            "total_metrics": 0,
            "total_traces": 0,
            "error_logs": 0,
            "error_traces": 0
        }

    parameters = {
        "project_ids": project_ids
    }

    logs = client.query(
        """
        SELECT
            count(),
            countIf(upper(level) = 'ERROR')
        FROM logs
        WHERE project_id IN {project_ids: Array(UInt64)}
        """,
        parameters=parameters
    ).result_rows[0]

    metrics = client.query(
        """
        SELECT count()
        FROM metrics
        WHERE project_id IN {project_ids: Array(UInt64)}
        """,
        parameters=parameters
    ).result_rows[0][0]

    traces = client.query(
        """
        SELECT
            count(),
            countIf(upper(status) = 'ERROR')
        FROM traces
        WHERE project_id IN {project_ids: Array(UInt64)}
        """,
        parameters=parameters
    ).result_rows[0]

    return {
        "total_projects": len(project_ids),
        "total_logs": logs[0],
        "total_metrics": metrics,
        "total_traces": traces[0],
        "error_logs": logs[1],
        "error_traces": traces[1]
    }



# RECENT WORKSPACE ACTIVITY
@router.get("/activity")
def get_recent_activity(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    projects = db.query(Project).filter(
        Project.owner_id == current_user.id
    ).all()

    project_ids = [
        project.id for project in projects
    ]

    if not project_ids:
        return []

    project_names = {
        project.id: project.name
        for project in projects
    }

    result = client.query(
        """
        SELECT
            project_id,
            timestamp,
            level,
            message,
            service_name
        FROM logs
        WHERE project_id IN {project_ids: Array(UInt64)}
        ORDER BY timestamp DESC
        LIMIT 10
        """,
        parameters={"project_ids": project_ids}
    )

    return [
        {
            "project_id": row[0],
            "project_name": project_names.get(
                row[0], "Unknown"
            ),
            "timestamp": row[1],
            "level": row[2],
            "message": row[3],
            "service_name": row[4]
        }
        for row in result.result_rows
    ]



# METRIC TIMESERIES (LAST 24 HOURS)
@router.get("/metrics/{project_id}/timeseries")
def get_metrics_timeseries(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    verify_project_ownership(project_id, db, current_user)

    result = client.query(
        """
        SELECT
            name,
            toStartOfHour(timestamp) AS time_bucket,
            avg(value) AS average_value,
            min(value) AS minimum_value,
            max(value) AS maximum_value,
            count() AS sample_count
        FROM metrics
        WHERE
            project_id = {project_id: UInt64}
            AND timestamp >= now() - INTERVAL 24 HOUR
        GROUP BY name, time_bucket
        ORDER BY time_bucket ASC
        """,
        parameters={"project_id": project_id}
    )

    return [
        {
            "name": row[0],
            "timestamp": row[1],
            "average": row[2],
            "minimum": row[3],
            "maximum": row[4],
            "count": row[5]
        }
        for row in result.result_rows
    ]