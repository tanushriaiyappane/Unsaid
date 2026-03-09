from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from uuid import UUID

# 1. Bus Model: The static identity of the bus
class BusBase(BaseModel):
    bus_number: str
    route_name: str
    is_active: bool = True

# 2. Telemetry Model: The "Live Pulse" of the AI detection
class TelemetryCreate(BaseModel):
    bus_id: UUID
    risk_score: float = Field(ge=0, le=100) # Must be between 0 and 100
    standing_count: int = 0
    seated_count: int = 0
    is_tampered: bool = False
    tamper_type: Optional[str] = None
    latitude: float
    longitude: float
    image_url: Optional[str] = None
    heatmap_url: Optional[str] = None

# 3. Incident Model: For RTO High-Priority Alerts
class IncidentCreate(BaseModel):
    bus_id: UUID
    incident_type: str # 'footboard_violation', 'overcrowding', 'tamper'
    severity_level: str # 'medium', 'high', 'critical'
    is_resolved: bool = False