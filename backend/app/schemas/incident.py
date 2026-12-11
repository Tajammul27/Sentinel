from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict


class IncidentCreate(BaseModel):
    title: str
    description: str | None = None
    severity: Literal["warning", "critical"] = "warning"


class IncidentUpdate(BaseModel):
    title: str | None = None
    description: str | None = None
    severity: Literal["warning", "critical"] | None = None
    status: Literal["open", "investigating", "resolved"] | None = None


class IncidentResponse(BaseModel):
    id: int
    title: str
    description: str | None
    severity: str
    status: str
    project_id: int
    created_at: datetime
    updated_at: datetime
    resolved_at: datetime | None

    model_config = ConfigDict(from_attributes=True)