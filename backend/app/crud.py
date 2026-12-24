from supabase import Client
from app.models import TelemetryCreate, IncidentCreate

# 1. Log AI Detection Data
def log_telemetry(supabase, telemetry):
    """
    Inserts a new telemetry record into the Supabase 'telemetry_logs' table.
    """
    log_data = {
        "bus_id": telemetry.bus_id,
        "risk_score": telemetry.risk_score,
        "standing_count": telemetry.standing_count,
        "seated_count": telemetry.seated_count,
        "latitude": telemetry.latitude,
        "longitude": telemetry.longitude,
        # --- NEW FIELDS ADDED HERE ---
        "has_evidence": telemetry.has_evidence,
        "evidence_url": telemetry.evidence_url
    }
    
    # Ensure the table name matches what you have in Supabase
    response = supabase.table("telemetry_logs").insert(log_data).execute()
    return response.data

# 2. Get Recent Logs for a specific bus
def get_bus_logs(db: Client, bus_id: str, limit: int = 10):
    response = db.table("telemetry_logs") \
        .select("*") \
        .eq("bus_id", bus_id) \
        .order("created_at", desc=True) \
        .limit(limit) \
        .execute()
    return response.data

# 3. Trigger an RTO Incident
def create_incident(db: Client, incident: IncidentCreate):
    data = incident.model_dump()
    data['bus_id'] = str(data['bus_id'])
    
    response = db.table("incidents").insert(data).execute()
    return response.data