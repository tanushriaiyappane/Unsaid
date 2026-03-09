from supabase import Client
from app.models import TelemetryCreate, IncidentCreate

# 1. Log AI Detection Data
def log_telemetry(db: Client, telemetry: TelemetryCreate):
    """
    Inserts live AI detection data into Supabase
    """
    # .model_dump() converts the Pydantic object into a dictionary for Supabase
    data = telemetry.model_dump()
    # Convert UUID to string for the database
    data['bus_id'] = str(data['bus_id'])
    
    response = db.table("telemetry_logs").insert(data).execute()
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