from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field, model_validator


class SpanEntry(BaseModel):
    trace_id: str = Field(min_length=1, max_length=64)
    span_id: str = Field(min_length=1, max_length=32)
    parent_span_id: str | None = None

    name: str = Field(min_length=1, max_length=200)
    service_name: str = Field(min_length=1, max_length=100)

    start_time: datetime
    end_time: datetime

    status: Literal["OK", "ERROR"] = "OK"

    attributes: dict = Field(default_factory=dict)

    @model_validator(mode="after")
    def validate_timing(self):
        if self.end_time < self.start_time:
            raise ValueError("Span end_time cannot be before start_time")
        return self


class TraceIngestRequest(BaseModel):
    spans: list[SpanEntry] = Field(min_length=1, max_length=1000)