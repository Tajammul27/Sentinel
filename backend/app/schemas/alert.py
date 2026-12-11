from datetime import datetime

from pydantic import BaseModel, ConfigDict


class AlertResponse(BaseModel):
    id: int
    rule_id: int
    project_id: int
    metric_name: str
    metric_value: float
    threshold: float
    severity: str
    status: str
    triggered_at: datetime
    resolved_at: datetime | None

    model_config = ConfigDict(from_attributes=True)