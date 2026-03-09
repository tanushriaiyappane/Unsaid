import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # By giving these a default value of "", they will ALWAYS exist 
    # as attributes, preventing the AttributeError.
    SUPABASE_URL: str = ""
    SUPABASE_ANON_KEY: str = ""
    SUPABASE_DB_PASSWORD: str = ""
    PROJECT_NAME: str = "Safe-Trans AI"

    # We won't use SettingsConfigDict for this test 
    # to see if it starts with defaults.
    
settings = Settings()