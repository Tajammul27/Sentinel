from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.sql import func

from app.core.dependencies import get_db, get_current_user
from app.models.incident import Incident
from app.models.project import Project
from app.models.user import User
from app.schemas.incident import (
    IncidentCreate,
    IncidentUpdate,
    IncidentResponse,
)

router = APIRouter(prefix="/incidents", tags=["Incidents"])


@router.post(
    "/projects/{project_id}",
    response_model=IncidentResponse
)
def create_incident(
    project_id: int,
    data: IncidentCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.owner_id == current_user.id
    ).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    incident = Incident(
        **data.model_dump(),
        project_id=project_id
    )

    db.add(incident)
    db.commit()
    db.refresh(incident)

    return incident


@router.get(
    "/projects/{project_id}",
    response_model=list[IncidentResponse]
)
def get_incidents(
    project_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.owner_id == current_user.id
    ).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    return db.query(Incident).filter(
        Incident.project_id == project_id
    ).order_by(Incident.created_at.desc()).all()


@router.patch("/{incident_id}", response_model=IncidentResponse)
def update_incident(
    incident_id: int,
    data: IncidentUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    incident = db.query(Incident).join(Project).filter(
        Incident.id == incident_id,
        Project.owner_id == current_user.id
    ).first()

    if not incident:
        raise HTTPException(status_code=404, detail="Incident not found")

    updates = data.model_dump(exclude_unset=True)

    for field, value in updates.items():
        setattr(incident, field, value)

    if updates.get("status") == "resolved":
        incident.resolved_at = func.now()
    elif updates.get("status") in ("open", "investigating"):
        incident.resolved_at = None

    db.commit()
    db.refresh(incident)

    return incident