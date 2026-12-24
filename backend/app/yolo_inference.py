import cv2
import numpy as np
import requests
import time
import os
from ultralytics import YOLO
from supabase import create_client

# --- 1. SUPABASE CONFIGURATION ---
# These credentials link your local script to the cloud database and storage.
SUPABASE_URL = "https://akkprfjzdufulzvziwtw.supabase.co"
SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFra3ByZmp6ZHVmdWx6dnppd3R3Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MDE1MjM4NSwiZXhwIjoyMDg1NzI4Mzg1fQ.ZeFeREeGrmw7oSybDOn0pAgWx6SbZx1D9wWjRAq3lS4" 
supabase = create_client(SUPABASE_URL, SUPABASE_KEY)

# --- 2. SYSTEM CONFIGURATION ---
model = YOLO("yolo11n.pt") 
API_URL = "http://127.0.0.1:8000/log-telemetry"
BUS_ID = "27a28c01-2ae2-4a7a-b482-a79cc739f1b6"
STANDING_THRESHOLD = 320         # Head Y-coordinate for standing detection
RISK_THRESHOLD_FOR_EVIDENCE = 70  # Risk score needed to trigger photo upload

EVIDENCE_DIR = "evidence_captures"
if not os.path.exists(EVIDENCE_DIR):
    os.makedirs(EVIDENCE_DIR)

# --- 3. CORE FUNCTIONS ---

def apply_privacy_blur(image):
    """Anonymizes faces using Gaussian blur to comply with privacy laws."""
    cascade_path = cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
    face_cascade = cv2.CascadeClassifier(cascade_path)
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    faces = face_cascade.detectMultiScale(gray, 1.1, 4)

    for (x, y, w, h) in faces:
        face_roi = image[y:y+h, x:x+w]
        image[y:y+h, x:x+w] = cv2.GaussianBlur(face_roi, (99, 99), 30)
    return image

def upload_to_supabase(file_path, file_name):
    """Uploads captured evidence to Supabase cloud storage."""
    try:
        bucket_name = "violations" 
        with open(file_path, 'rb') as f:
            supabase.storage.from_(bucket_name).upload(path=file_name, file=f)
        return supabase.storage.from_(bucket_name).get_public_url(file_name)
    except Exception as e:
        print(f"❌ Upload Error: {e}")
        return None

def capture_violation_evidence(frame, bus_id):
    """Saves a privacy-blurred image and pushes it to the cloud."""
    timestamp = int(time.time())
    filename = f"{bus_id}_{timestamp}.jpg"
    filepath = os.path.join(EVIDENCE_DIR, filename)
    processed_frame = apply_privacy_blur(frame.copy())
    cv2.imwrite(filepath, processed_frame)
    return upload_to_supabase(filepath, filename)

# --- 4. DATA SOURCE SELECTION ---
print("\n" + "="*50)
print(" SAFE-TRANS AI: SYSTEM INITIALIZATION")
print("="*50)
print("1. Live Webcam (Real-time mode)")
print("2. Video File (bus.mp4 simulation)")
choice = input("\nSelect Input Source (1 or 2): ")

if choice == "2":
    SOURCE = "bus.mp4"
    print(f"🚀 Loading simulation: {SOURCE}...")
else:
    SOURCE = 0 
    print("🚀 Initializing Hardware Camera...")

cap = cv2.VideoCapture(SOURCE)

last_sync = time.time()
evidence_sent_this_violation = False
current_evidence_url = None

# --- 5. MAIN AI PROCESSING LOOP ---
while cap.isOpened():
    ret, frame = cap.read()
    if not ret: break

    # AI Detection (Filtering for Class 0: Person)
    results = model(frame, classes=[0], conf=0.25, verbose=False)
    detections = results[0].boxes
    
    current_seated = 0
    current_standing = 0

    for box in detections:
        x1, y1, x2, y2 = box.xyxy[0]
        # Coordinate Logic: Head position vs Threshold
        if y1 < STANDING_THRESHOLD:
            current_standing += 1
            color = (0, 0, 255) # Red for high-risk standing
        else:
            current_seated += 1
            color = (0, 255, 0) # Green for seated
        cv2.rectangle(frame, (int(x1), int(y1)), (int(x2), int(y2)), color, 2)

    # Weighted Risk Score Calculation
    total_ppl = current_seated + current_standing
    risk_score = min(100, (current_standing * 8) + (total_ppl * 2))

    # Evidence Trigger: Only uploads once per violation event
    if risk_score >= RISK_THRESHOLD_FOR_EVIDENCE and not evidence_sent_this_violation:
        current_evidence_url = capture_violation_evidence(frame, BUS_ID)
        evidence_sent_this_violation = True 
    elif risk_score < RISK_THRESHOLD_FOR_EVIDENCE:
        evidence_sent_this_violation = False 
        current_evidence_url = None

    # Telemetry Sync to Cloud (Every 2 seconds)
    if time.time() - last_sync > 2:
        payload = {
            "bus_id": BUS_ID, 
            "risk_score": float(risk_score),
            "standing_count": current_standing, 
            "seated_count": current_seated,
            "latitude": 11.9416, 
            "longitude": 79.8083,
            "has_evidence": evidence_sent_this_violation,
            "evidence_url": current_evidence_url
        }
        try:
            requests.post(API_URL, json=payload, timeout=1)
            print(f"📡 Cloud Sync Status: Risk {int(risk_score)}% | Evidence: {'YES' if evidence_sent_this_violation else 'NO'}")
        except: 
            pass
        last_sync = time.time()

    # Heads-Up Display
    cv2.putText(frame, f"RISK LEVEL: {int(risk_score)}%", (20, 45), 1, 2, (0, 0, 255), 3)
    cv2.imshow("Safe-Trans AI: Inference Console", frame)
    if cv2.waitKey(1) & 0xFF == ord('q'): break

cap.release()
cv2.destroyAllWindows()