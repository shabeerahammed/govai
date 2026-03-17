# GovAI Backend (Demo)

Scalable backend for **AI Governance Call‑to‑Text Delivery Agent** using Node.js + AWS (mockable).

## Features
1. **Call Processing API**
   - Upload audio → S3
   - Start AWS Transcribe
   - Return transcription (mocked in local mode)
2. **AI Processing (Bedrock)**
   - Extract intent + entities + confidence
3. **Governance Engine**
   - Low confidence → `REVIEW_REQUIRED`
   - Profanity → `BLOCKED`
   - Missing order ID/address → `REVIEW_REQUIRED`
   - Sensitive data masking
   - `governance_score`
4. **Delivery APIs**
   - Create delivery
   - Update delivery status
   - Fetch order details
5. **Logs & Monitoring**
   - Stores transcription, AI response, governance output

## Run Locally
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

By default `.env.example` sets `MOCK_AWS=true` to avoid real AWS calls.

## API Endpoints
### POST /api/call/upload
Upload audio file (multipart/form‑data).

**Request**
```bash
curl -X POST http://localhost:8080/api/call/upload \
  -F "audio=@sample.mp3" \
  -F "languageCode=en-US"
```

**Response**
```json
{
  "message": "uploaded",
  "s3Key": "mock/...",
  "s3Uri": "s3://mock-bucket/mock/...",
  "transcribe": {
    "jobName": "mock-job-...",
    "status": "COMPLETED",
    "transcriptText": "Customer called to change the delivery address for order 12345 to Dubai Marina.",
    "averageConfidence": 87
  }
}
```

### POST /api/call/process
Process transcription + AI + governance.

**Request**
```bash
curl -X POST http://localhost:8080/api/call/process \
  -H "Content-Type: application/json" \
  -d '{
    "callId": "C-1001",
    "transcription": "Customer called to change the delivery address for order 12345 to Dubai Marina."
  }'
```

**Response**
```json
{
  "callId": "C-1001",
  "transcription": "Customer called to change the delivery address for order 12345 to Dubai Marina.",
  "ai_result": {
    "intent": "CHANGE_ADDRESS",
    "entities": {
      "order_id": "12345",
      "new_address": "Dubai Marina"
    },
    "confidence": 87
  },
  "governance": {
    "status": "APPROVED",
    "flags": [],
    "governance_score": 100,
    "masked_transcription": "Customer called to change the delivery address for order 12345 to [REDACTED_ADDRESS].",
    "masked_entities": {
      "order_id": "12345",
      "new_address": "[REDACTED_ADDRESS]"
    },
    "confidence": 87
  }
}
```

### GET /api/call/logs
Fetch recent logs.
```bash
curl http://localhost:8080/api/call/logs?limit=10
```

### POST /api/delivery/create
```bash
curl -X POST http://localhost:8080/api/delivery/create \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "12345",
    "address": "Dubai Marina",
    "items": ["Phone Case", "Charger"]
  }'
```

### PUT /api/delivery/update
```bash
curl -X PUT http://localhost:8080/api/delivery/update \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "12345",
    "status": "in-transit"
  }'
```

### GET /api/delivery/:orderId
```bash
curl http://localhost:8080/api/delivery/12345
```

## Notes
- If `MONGO_URI` is not set, data is stored in memory (demo mode).
- Set `MOCK_AWS=false` to use real AWS services (S3/Transcribe/Bedrock).
