"""
Test script to verify configuration loading.
Run this to test if environment variables are loaded correctly.
"""

import os
import sys
from pathlib import Path

# Add the app directory to Python path
sys.path.append(str(Path(__file__).parent / "app"))

try:
    from config import settings, get_settings
    
    print("✅ Configuration loaded successfully!")
    print(f"App Name: {settings.app_name}")
    print(f"App Version: {settings.app_version}")
    print(f"Debug Mode: {settings.debug}")
    print(f"Host: {settings.host}")
    print(f"Port: {settings.port}")
    
    # Test Supabase configuration (without exposing sensitive data)
    print(f"Supabase URL configured: {'✅' if settings.supabase_url else '❌'}")
    print(f"Supabase Anon Key configured: {'✅' if settings.supabase_anon_key else '❌'}")
    print(f"Supabase DB Password configured: {'✅' if settings.supabase_db_password else '❌'}")
    
    # Test AI model configuration
    print(f"YOLO Model Path: {settings.yolo_model_path}")
    print(f"YOLO Pose Model Path: {settings.yolo_pose_model_path}")
    print(f"YOLO Confidence Threshold: {settings.yolo_confidence_threshold}")
    
    # Test risk assessment thresholds
    print(f"Danger Zone High Risk Threshold: {settings.danger_zone_high_risk_threshold}%")
    print(f"Aisle Density High Risk Threshold: {settings.aisle_density_high_risk_threshold}%")
    
    print("\n✅ All configuration parameters loaded successfully!")
    
except Exception as e:
    print(f"❌ Error loading configuration: {e}")
    print("\nMake sure you have:")
    print("1. Created a .env file in the backend directory")
    print("2. Set the required environment variables (see .env.example)")
    print("3. Installed pydantic-settings: pip install pydantic-settings")