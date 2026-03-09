import cv2
import numpy as np
import requests
import time
import os
from ultralytics import YOLO

# --- SYSTEM CONFIG ---
model = YOLO("yolo11n.pt") 
API_URL = "http://127.0.0.1:8000/log-telemetry"
BUS_ID = "27a28c01-2ae2-4a7a-b482-a79cc739f1b6"
# Threshold: If head (y1) is above this pixel value, they are 'Standing'
STANDING_THRESHOLD = 320 

# --- SOURCE SELECTION ---
print("\n" + "="*50)
print(" SAFE-TRANS AI: KEYPOINT HEURISTIC MODE")
print("="*50)
choice = input("\nSelect Mode: 1 (Webcam) or 2 (bus.mp4): ")
SOURCE = "bus.mp4" if choice == "2" else 0

cap = cv2.VideoCapture(SOURCE)
last_sync = time.time()

while cap.isOpened():
    ret, frame = cap.read()
    if not ret: break

    # 1. AI DETECTION (YOLOv11)
    results = model(frame, classes=[0], conf=0.25, verbose=False)
    detections = results[0].boxes
    
    current_seated = 0
    current_standing = 0

    for box in detections:
        x1, y1, x2, y2 = box.xyxy[0]
        
        # PROTOTYPE POSE LOGIC: 
        # Using head-height (y1) to differentiate sitting vs standing
        # In the bus.mp4 perspective, standing passengers have heads high in the frame
        if y1 < STANDING_THRESHOLD:
            current_standing += 1
            color = (0, 0, 255) # Red for Standing
            label = "STND"
        else:
            current_seated += 1
            color = (0, 255, 0) # Green for Seated
            label = "SEAT"
            
        cv2.rectangle(frame, (int(x1), int(y1)), (int(x2), int(y2)), color, 2)
        cv2.putText(frame, label, (int(x1), int(y1)-5), 1, 1, color, 2)

    # 2. CALIBRATED RISK LOGIC
    total_ppl = current_seated + current_standing
    risk_score = min(100, (current_standing * 8) + (total_ppl * 2))

    # 3. CLOUD SYNC
    if time.time() - last_sync > 2:
        payload = {
            "bus_id": BUS_ID, "risk_score": float(risk_score),
            "standing_count": current_standing, "seated_count": current_seated,
            "latitude": 11.9416, "longitude": 79.8083
        }
        try:
            requests.post(API_URL, json=payload, timeout=1)
            print(f"✅ Sync: Standing={current_standing} | Risk={risk_score}%")
        except: pass
        last_sync = time.time()

    # 4. HUD
    cv2.putText(frame, f"STANDING: {current_standing}", (20, 40), 1, 2, (0, 0, 255), 3)
    cv2.putText(frame, f"SEATED: {current_seated}", (20, 80), 1, 2, (0, 255, 0), 3)
    cv2.imshow("Safe-Trans AI: Pose Heuristic", frame)
    if cv2.waitKey(1) & 0xFF == ord('q'): break

cap.release()
cv2.destroyAllWindows()