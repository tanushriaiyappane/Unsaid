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
    bus_id: str
    risk_score: float
    standing_count: int
    seated_count: int
    latitude: float
    longitude: float
    # --- NEW FIELDS ---
    has_evidence: bool= False # Tells the system if a blurred photo was taken
    evidence_url: Optional[str] = None  # Stores the link to the photo in Supabase

# 3. Incident Model: For RTO High-Priority Alerts
class IncidentCreate(BaseModel):
    bus_id: UUID
    incident_type: str # 'footboard_violation', 'overcrowding', 'tamper'
    severity_level: str # 'medium', 'high', 'critical'
    is_resolved: bool = False