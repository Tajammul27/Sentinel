from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.database.postgres import Base


class AlertRule(Base):
    __tablename__ = "alert_rules"

    id = Column(Integer, primary_key=True, index=True)

    name = Column(String(100), nullable=False)
    metric_name = Column(String(100), nullable=False)

    operator = Column(String(10), nullable=False)
    threshold = Column(Float, nullable=False)

    severity = Column(String(20), default="warning")
    is_active = Column(Boolean, default=True)

    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)

    created_at = Column(DateTime(timezone=True), server_default=func.now())