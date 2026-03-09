from supabase import create_client, Client
from app.config import settings

# This function creates a connection to your Supabase project
def get_supabase() -> Client:
    # We are bypassing config.py for a second to see if it works
    url = "https://akkprfjzdufulzvziwtw.supabase.co"

    key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFra3ByZmp6ZHVmdWx6dnppd3R3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAxNTIzODUsImV4cCI6MjA4NTcyODM4NX0.GCytXUguq2L5IBLY13qqTM1a40KEmjAyOZXz4n17tQU"

    return create_client(url, key)

# Create a global instance for easy access
supabase: Client = get_supabase()