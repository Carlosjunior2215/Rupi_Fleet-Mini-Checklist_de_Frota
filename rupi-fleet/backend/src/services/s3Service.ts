import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import crypto from "crypto";
import path from "path";

const isLocalStack = process.env.USE_LOCALSTACK === "true";

const s3 = new S3Client({
  region: process.env.AWS_REGION ?? "us-east-1",
  ...(isLocalStack && {
    endpoint: process.env.LOCALSTACK_ENDPOINT ?? "http://localhost:4566",
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? "test",
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? "test",
    },
  }),
});

const bucket = process.env.S3_BUCKET ?? "rupi-fleet-photos";

export function generateS3Key(filename: string): string {
  const ext = path.extname(filename);
  const id = crypto.randomUUID();
  return `checklists/${id}${ext}`;
}

export async function getUploadPresignedUrl(key: string, contentType: string): Promise<string> {
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
  });
  return getSignedUrl(s3, command, { expiresIn: 300 });
}

export async function getDownloadPresignedUrl(key: string): Promise<string> {
  const command = new GetObjectCommand({ Bucket: bucket, Key: key });
  return getSignedUrl(s3, command, { expiresIn: 3600 });
}
