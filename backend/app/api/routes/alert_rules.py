from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models.alert_rule import AlertRule
from app.models.project import Project
from app.models.user import User
from app.schemas.alert_rule import (
    AlertRuleCreate,
    AlertRuleUpdate,
    AlertRuleResponse,
)
from app.models.alert import Alert
from app.schemas.alert import AlertResponse
from sqlalchemy.sql import func

router = APIRouter(prefix="/alerts", tags=["Alerts"])


def verify_project(project_id: int, db: Session, user: User):
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.owner_id == user.id
    ).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    return project


@router.post(
    "/projects/{project_id}/rules",
    response_model=AlertRuleResponse
)
def create_alert_rule(
    project_id: int,
    data: AlertRuleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    verify_project(project_id, db, current_user)

    rule = AlertRule(
        **data.model_dump(),
        project_id=project_id
    )

    db.add(rule)
    db.commit()
    db.refresh(rule)

    return rule


@router.get(
    "/projects/{project_id}/rules",
    response_model=list[AlertRuleResponse]
)
def get_alert_rules(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    verify_project(project_id, db, current_user)

    return db.query(AlertRule).filter(
        AlertRule.project_id == project_id
    ).all()


@router.patch(
    "/rules/{rule_id}",
    response_model=AlertRuleResponse
)
def update_alert_rule(
    rule_id: int,
    data: AlertRuleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    rule = db.query(AlertRule).join(Project).filter(
        AlertRule.id == rule_id,
        Project.owner_id == current_user.id
    ).first()

    if not rule:
        raise HTTPException(status_code=404, detail="Alert rule not found")

    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(rule, field, value)

    db.commit()
    db.refresh(rule)

    return rule


@router.delete("/rules/{rule_id}")
def delete_alert_rule(
    rule_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    rule = db.query(AlertRule).join(Project).filter(
        AlertRule.id == rule_id,
        Project.owner_id == current_user.id
    ).first()

    if not rule:
        raise HTTPException(status_code=404, detail="Alert rule not found")

    db.delete(rule)
    db.commit()

    return {"message": "Alert rule deleted successfully"}

# Retrive alert fro a project
@router.get(
    "/projects/{project_id}",
    response_model = list [AlertResponse]
)
def get_project_alerts(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    verify_project(project_id,db,current_user)

    return db.query(Alert).filter(
        Alert.project_id == project_id

    ).order_by(Alert.triggered_at.desc()).all()

# Resolve an alert
@router.patch("/rules/alerts/{alert_id}/resolve")
def resolve_alert(
    alert_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    alert = db.query(Alert).join(Project).filter(
        Alert.id == alert_id,
        Project.owner_id == current_user.id
    ).first()

    if not alert:
        raise HTTPException(status_code=404, detail="Alert not found")

    alert.status = "resolved"
    alert.resolved_at = func.now()

    db.commit()
    db.refresh(alert)

    return {
        "message": "Alert resolved successfully",
        "alert_id": alert.id,
        "status": alert.status
    }