import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { TranscribeClient, StartTranscriptionJobCommand } from '@aws-sdk/client-transcribe';
import { v4 as uuid } from 'uuid';
import { env } from '../config/env.js';

const s3Client = new S3Client({
  region: env.awsRegion,
  credentials: env.awsAccessKeyId && env.awsSecretAccessKey
    ? {
        accessKeyId: env.awsAccessKeyId,
        secretAccessKey: env.awsSecretAccessKey,
      }
    : undefined,
});

const transcribeClient = new TranscribeClient({
  region: env.awsRegion,
  credentials: env.awsAccessKeyId && env.awsSecretAccessKey
    ? {
        accessKeyId: env.awsAccessKeyId,
        secretAccessKey: env.awsSecretAccessKey,
      }
    : undefined,
});

export const uploadAudioToS3 = async ({ buffer, filename, contentType }) => {
  if (env.mockAws) {
    const key = `mock/${uuid()}-${filename}`;
    return {
      bucket: env.s3Bucket || 'mock-bucket',
      key,
      s3Uri: `s3://${env.s3Bucket || 'mock-bucket'}/${key}`,
    };
  }

  if (!env.s3Bucket) {
    throw new Error('AWS_S3_BUCKET is required when MOCK_AWS=false');
  }

  const key = `uploads/${uuid()}-${filename}`;
  await s3Client.send(new PutObjectCommand({
    Bucket: env.s3Bucket,
    Key: key,
    Body: buffer,
    ContentType: contentType || 'audio/mpeg',
  }));

  return { bucket: env.s3Bucket, key, s3Uri: `s3://${env.s3Bucket}/${key}` };
};

export const startTranscriptionJob = async ({ s3Uri, languageCode = 'en-US' }) => {
  if (env.mockAws) {
    return {
      jobName: `mock-job-${uuid()}`,
      status: 'COMPLETED',
      transcriptText:
        'Customer called to change the delivery address for order 12345 to Dubai Marina.',
      averageConfidence: 87,
    };
  }

  const jobName = `govai-${uuid()}`;
  const cmd = new StartTranscriptionJobCommand({
    TranscriptionJobName: jobName,
    LanguageCode: languageCode,
    Media: { MediaFileUri: s3Uri },
    OutputBucketName: env.s3Bucket,
    Settings: {
      ShowSpeakerLabels: false,
      ShowAlternatives: false,
    },
  });

  await transcribeClient.send(cmd);

  return { jobName, status: 'IN_PROGRESS' };
};
