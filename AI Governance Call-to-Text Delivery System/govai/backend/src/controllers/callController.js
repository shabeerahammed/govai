import { v4 as uuid } from 'uuid';
import { uploadAudioToS3, startTranscriptionJob } from '../services/transcribeService.js';
import { analyzeTranscription } from '../services/bedrockService.js';
import { applyGovernance } from '../services/governanceService.js';
import { createLog, listLogs } from '../services/logService.js';

export const uploadCall = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'audio file is required' });
  }

  const { buffer, originalname, mimetype } = req.file;
  const upload = await uploadAudioToS3({
    buffer,
    filename: originalname,
    contentType: mimetype,
  });

  const transcribe = await startTranscriptionJob({
    s3Uri: upload.s3Uri,
    languageCode: req.body?.languageCode || 'en-US',
  });

  res.status(201).json({
    message: 'uploaded',
    s3Key: upload.key,
    s3Uri: upload.s3Uri,
    transcribe,
  });
};

export const processCall = async (req, res) => {
  const callId = req.body.callId || `call-${uuid()}`;
  const { transcription, s3Uri, languageCode } = req.body;

  let transcriptText = transcription;
  let transcribeMeta = null;

  if (!transcriptText) {
    if (!s3Uri) {
      return res.status(400).json({ error: 'transcription or s3Uri is required' });
    }
    transcribeMeta = await startTranscriptionJob({ s3Uri, languageCode });
    if (transcribeMeta.status !== 'COMPLETED') {
      return res.status(202).json({
        message: 'transcription job started',
        callId,
        transcribe: transcribeMeta,
      });
    }
    transcriptText = transcribeMeta.transcriptText;
  }

  const aiResult = await analyzeTranscription(transcriptText);
  const governance = applyGovernance({
    transcription: transcriptText,
    aiResult,
    transcriptionConfidence: transcribeMeta?.averageConfidence,
  });

  await createLog({
    callId,
    s3Key: req.body.s3Key,
    transcription: transcriptText,
    aiResult,
    governance,
  });

  res.json({
    callId,
    transcription: transcriptText,
    ai_result: aiResult,
    governance,
  });
};

export const getLogs = async (req, res) => {
  const limit = Number(req.query.limit || 50);
  const logs = await listLogs(limit);
  res.json({ items: logs });
};
