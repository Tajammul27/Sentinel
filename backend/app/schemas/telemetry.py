from datetime import datetime, timezone
from typing import Literal
from pydantic import BaseModel,Field

class LogEntry(BaseModel):
    timestamp: datetime = Field(
        default_factory=lambda:datetime.now(timezone.utc)
    )
    level: Literal["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"]
    message: str = Field(min_length=1)
    service_name: str = Field(min_length=1, max_length=100)
    attributes: dict = Field(default_factory=dict)


class LogIngestRequest(BaseModel):
    logs: list[LogEntry] = Field(min_length=1, max_length=1000)

