from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware # Add this import
from app.config import settings
from app.dependencies import supabase 
from app.models import TelemetryCreate
from app import crud
from .bedrock_service import get_kiro_analysis # Import your new service
from fastapi import FastAPI
import json  
from app.bedrock_service import get_kiro_analysis
# ... other imports

# 1. Create the app first!
app = FastAPI(title=settings.PROJECT_NAME)

# 2. Add CORS immediately after creating 'app'
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 3. Now define your routes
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

@app.post("/log-telemetry")
async def create_bus_log(telemetry: TelemetryCreate):
    try:
        result = crud.log_telemetry(supabase, telemetry)
        return {"status": "success", "data": result}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.get("/bus-history/{bus_id}")
async def get_history(bus_id: str):
    data = crud.get_bus_logs(supabase, bus_id)
    return {"data": data}

@app.get("/kiro-insight/{bus_id}")
async def fetch_kiro_insight(bus_id: str):
    """
    Endpoint for the React frontend to get Generative AI insights from Kiro (Bedrock).
    """
    try:
        # 1. Fetch the last 10 telemetry logs for this bus from Supabase
        response = supabase.table("telemetry_logs") \
            .select("*") \
            .eq("bus_id", bus_id) \
            .order("created_at", desc=True) \
            .limit(10) \
            .execute()
        
        telemetry_data = response.data
        
        if not telemetry_data:
            return {"insight": "No recent telemetry data found to analyze."}

        # 2. Pass the raw data to Bedrock (Kiro)
        insight = get_kiro_analysis(telemetry_data)
        
        return {"insight": insight}

    except Exception as e:
        print(f"Kiro Endpoint Error: {e}")
        return {"insight": "Kiro is currently offline. Please check AWS Bedrock permissions."}