import { BedrockRuntimeClient, InvokeModelCommand } from '@aws-sdk/client-bedrock-runtime';
import { env } from '../config/env.js';

const bedrockClient = new BedrockRuntimeClient({
  region: env.awsRegion,
  credentials: env.awsAccessKeyId && env.awsSecretAccessKey
    ? {
        accessKeyId: env.awsAccessKeyId,
        secretAccessKey: env.awsSecretAccessKey,
      }
    : undefined,
});

const defaultMock = {
  intent: 'CHANGE_ADDRESS',
  entities: {
    order_id: '12345',
    new_address: 'Dubai Marina',
  },
  confidence: 87,
};

export const analyzeTranscription = async (transcription) => {
  if (env.mockAws) {
    return { ...defaultMock, raw: { mock: true } };
  }

  if (!env.bedrockModelId) {
    throw new Error('BEDROCK_MODEL_ID is required when MOCK_AWS=false');
  }

  const prompt = `
You are an information extraction engine. Return ONLY valid JSON in this schema:
{
  "intent": "CHANGE_ADDRESS | ORDER_ISSUE | COMPLAINT | OTHER",
  "entities": { "order_id": "", "new_address": "", "date": "" },
  "confidence": 0-100
}
Text:
${transcription}
`.trim();

  const body = JSON.stringify({
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 500,
    temperature: 0.2,
  });

  const cmd = new InvokeModelCommand({
    modelId: env.bedrockModelId,
    contentType: 'application/json',
    accept: 'application/json',
    body,
  });

  const resp = await bedrockClient.send(cmd);
  const payload = new TextDecoder().decode(resp.body);

  // Attempt to parse JSON from the response
  let parsed = defaultMock;
  try {
    parsed = JSON.parse(payload);
  } catch {
    // fallback: keep defaultMock
  }

  return { ...parsed, raw: payload };
};
