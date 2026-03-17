import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: process.env.PORT || 8080,
  nodeEnv: process.env.NODE_ENV || 'development',
  awsRegion: process.env.AWS_REGION || 'us-east-1',
  awsAccessKeyId: process.env.AWS_ACCESS_KEY_ID,
  awsSecretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  s3Bucket: process.env.AWS_S3_BUCKET,
  transcribeRoleArn: process.env.AWS_TRANSCRIBE_ROLE_ARN,
  bedrockModelId: process.env.BEDROCK_MODEL_ID,
  mongoUri: process.env.MONGO_URI,
  mockAws: String(process.env.MOCK_AWS || 'true').toLowerCase() === 'true',
};
