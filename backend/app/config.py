import os
from pathlib import Path
from dotenv import load_dotenv
from pydantic_settings import BaseSettings

# Find the .env file relative to this file
BASE_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = os.path.join(BASE_DIR, ".env")

# Force load the .env file into the system's environment variables
load_dotenv(ENV_PATH)

class Settings(BaseSettings):
    # This tells Python: "Look in the system environment first"
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
    SUPABASE_ANON_KEY: str = os.getenv("SUPABASE_ANON_KEY", "")
    SUPABASE_DB_PASSWORD: str = os.getenv("SUPABASE_DB_PASSWORD", "")
    PROJECT_NAME: str = "Safe-Trans AI"

settings = Settings()

# Debug Print: This will show in your terminal so we can be 100% sure
if not settings.SUPABASE_URL:
    print(f"❌ WARNING: .env not found or empty at {ENV_PATH}")
else:
    print(f"✅ SUCCESS: Loaded .env from {ENV_PATH}")