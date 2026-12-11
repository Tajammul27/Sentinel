from datetime import datetime, timezone
from pydantic import BaseModel, Field

class MetricEntry(BaseModel):
    timestamp: datetime = Field(
        default_factory = lambda: datetime.now(timezone.utc)

    )

    name: str = Field(min_length=1, max_length=100)
    value: float
    unit: str =  Field(default="", max_length=20)
    service_name: str = Field(min_length=1, max_length=200)
    attributes: dict = Field(default_factory=dict)

class MetricIngestRequest(BaseModel):
    metrics: list[MetricEntry] = Field(min_length=1, max_length=1000)