from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.sql import func

from app.database.postgres import Base


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)

    rule_id = Column(Integer, ForeignKey("alert_rules.id"), nullable=False)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False)

    metric_name = Column(String(100), nullable=False)
    metric_value = Column(Float, nullable=False)
    threshold = Column(Float, nullable=False)

    severity = Column(String(20), nullable=False)
    status = Column(String(20), default="open")

    triggered_at = Column(DateTime(timezone=True), server_default=func.now())
    resolved_at = Column(DateTime(timezone=True), nullable=True)