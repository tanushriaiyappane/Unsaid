from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.dependencies import supabase 
from app.models import TelemetryCreate
from app import crud
from app.bedrock_service import get_kiro_analysis
import json

# 1. Create the app
app = FastAPI(title=settings.PROJECT_NAME)

# 2. Add CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": f"Welcome to {settings.PROJECT_NAME}", "status": "Online"}

@app.get("/test-supabase")
async def test_supabase():
    try:
        response = supabase.table("buses").select("*").limit(1).execute()
        return {"status": "connected", "data": response.data}
    except Exception as e:
        return {"status": "error", "message": str(e)}

# --- UPDATED: LOG TELEMETRY WITH EVIDENCE ---
@app.post("/log-telemetry")
async def create_bus_log(telemetry: TelemetryCreate):
    """
    Receives telemetry and evidence flags from the YOLO script.
    """
    try:
        # Pass the updated telemetry model (including has_evidence) to CRUD
        result = crud.log_telemetry(supabase, telemetry)
        
        # If evidence was just captured, we log a special note in the console
        if telemetry.has_evidence:
            print(f"🚨 High Risk Detected for Bus {telemetry.bus_id}. Evidence flagged.")
            
        return {"status": "success", "data": result}
    except Exception as e:
        print(f"Telemetry Log Error: {e}")
        return {"status": "error", "message": str(e)}

@app.get("/bus-history/{bus_id}")
async def get_history(bus_id: str):
    data = crud.get_bus_logs(supabase, bus_id)
    return {"data": data}

@app.get("/kiro-insight/{bus_id}")
async def fetch_kiro_insight(bus_id: str):
    """
    Updated Kiro insight to prioritize analyzing 'Evidence' logs.
    """
    try:
        # Fetch last 10 logs
        response = supabase.table("telemetry_logs") \
            .select("*") \
            .eq("bus_id", bus_id) \
            .order("created_at", desc=True) \
            .limit(10) \
            .execute()
        
        telemetry_data = response.data
        
        if not telemetry_data:
            return {"insight": "No recent telemetry data found to analyze."}

        # Bedrock logic remains the same, but now receives the 'has_evidence' context
        insight = get_kiro_analysis(telemetry_data)
        
        return {"insight": insight}

    except Exception as e:
        print(f"Kiro Endpoint Error: {e}")
        return {"insight": "Kiro is currently offline. Please check AWS Bedrock permissions."}