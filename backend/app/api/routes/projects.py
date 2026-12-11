from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models.project import Project
from app.models.user import User
from app.schemas.project import ProjectCreate
import secrets
import hashlib
from app.models.api_key import APIKey
from app.schemas.api_key import APIKeyCreate
from fastapi import HTTPException

router = APIRouter(prefix="/projects", tags=["Projects"])

@router.post("/")
def create_project(
    data: ProjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)

):
    project = Project(
        name=data.name,
        description=data.description,
        owner_id=current_user.id
    )

    db.add(project)
    db.commit()
    db.refresh(project)

    return {
        "id": project.id,
        "name": project.name,
        "description": project.description,
        "owner_id": project.owner_id,
        "created_at": project.created_at
    }

@router.get("/")
def get_projects(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    projects = db.query(Project).filter(
        Project.owner_id == current_user.id 
    ).all()

    return projects

@router.post("/{project_id}/keys")
def create_api_key(
    project_id: int,
    data: APIKeyCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    project = db.query(Project).filter(
        Project.id == project_id,
        Project.owner_id == current_user.id
    ).first()

    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    key = "sn_live_" + secrets.token_urlsafe(32)
    key_hash = hashlib.sha256(key.encode()).hexdigest()

    api_key = APIKey(
        project_id = project.id,
        name = data.name,
        key_prefix = key[:12],
        key_hash= key_hash
    )

    db.add(api_key)
    db.commit()
    db.refresh(api_key)

    return{
        "id": api_key.id,
        "name": api_key.name,
        "key": key,
        "key_prefix": api_key.key_prefix
    }

@router.patch("/{project_id}/keys/{key_id}/revoke")
def revoke_api_key(
    project_id: int,
    key_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    api_key = db.query(APIKey).join(Project).filter(
        APIKey.id == key_id,
        APIKey.project_id == project_id,
        Project.owner_id == current_user.id
    ).first()

    if not api_key:
        raise HTTPException(
            status_code=404,
            detail="API key not found"
        )

    api_key.is_active = False

    db.commit()

    return {
        "message": "API key revoked successfully",
        "key_id": api_key.id,
        "is_active": api_key.is_active
    }