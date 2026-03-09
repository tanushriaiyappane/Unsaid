import boto3
import json
import os
from dotenv import load_dotenv

load_dotenv()

# Initialize the Bedrock Runtime client
# Nova models are highly available in us-east-1
bedrock = boto3.client(
    service_name='bedrock-runtime',
    region_name=os.getenv("AWS_REGION", "us-east-1"),
    aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
    aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY")1
    1
    
)

def get_kiro_analysis(telemetry_data):
    """
    Uses Amazon Nova Micro for lightning-fast safety audits.
    """
    # Use the specific Nova Micro Model ID for 2026
    # If on-demand throughput issues persist, use the profile ID: "us.amazon.nova-micro-v1:0"
    model_id = "amazon.nova-micro-v1:0"

    prompt = f"""
    You are Kiro, the AI Safety Inspector for Puducherry RTO. 
    Analyze this telemetry: {json.dumps(telemetry_data)}
    
    1. Provide a 2-sentence safety summary.
    2. Give one specific instruction for the RTO (e.g., dispatch inspector to East Coast Road).
    """

    # Nova models are optimized for the 'messages' structure
    body = json.dumps({
        "inferenceConfig": {
            "maxTokens": 300,
            "temperature": 0.7,
            "topP": 0.9
        },
        "messages": [
            {
                "role": "user",
                "content": [{"text": prompt}]
            }
        ]
    })

    try:
        response = bedrock.invoke_model(
            modelId=model_id,
            body=body,
            contentType="application/json",
            accept="application/json"
        )
        
        response_body = json.loads(response.get('body').read())
        
        # Extract the text from Nova's response structure
        return response_body['output']['message']['content'][0]['text']

    except Exception as e:
        return f"Kiro Analysis Error: {str(e)}"