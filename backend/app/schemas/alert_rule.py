from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict


class AlertRuleCreate(BaseModel):
    name: str
    metric_name: str
    operator: Literal[">", "<", ">=", "<="]
    threshold: float
    severity: Literal["warning", "critical"] = "warning"


class AlertRuleUpdate(BaseModel):
    name: str | None = None
    metric_name: str | None = None
    operator: Literal[">", "<", ">=", "<="] | None = None
    threshold: float | None = None
    severity: Literal["warning", "critical"] | None = None
    is_active: bool | None = None


class AlertRuleResponse(BaseModel):
    id: int
    name: str
    metric_name: str
    operator: str
    threshold: float
    severity: str
    is_active: bool
    project_id: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)