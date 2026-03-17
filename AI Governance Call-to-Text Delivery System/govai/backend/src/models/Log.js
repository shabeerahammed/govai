import mongoose from 'mongoose';

const LogSchema = new mongoose.Schema(
  {
    callId: { type: String, index: true },
    s3Key: String,
    transcription: String,
    aiResult: Object,
    governance: Object,
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'call_logs' }
);

export const LogModel = mongoose.models.Log || mongoose.model('Log', LogSchema);
