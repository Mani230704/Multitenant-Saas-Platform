import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import fs from "fs";
import path from "path";
import crypto from "crypto";

function s3Configured() {
  return !!(process.env.S3_BUCKET && process.env.AWS_REGION && process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY);
}

function makeKey(tenantId, originalName) {
  const ext = path.extname(originalName) || ".png";
  const id = crypto.randomBytes(10).toString("hex");
  return `tenants/${tenantId}/branding/${id}${ext}`;
}

export async function uploadLogo({ tenantId, file }) {
  if (!file) throw Object.assign(new Error("No file uploaded"), { statusCode: 400 });

  // If S3 isn't configured, save locally and return a local URL path
  const localDir = process.env.LOCAL_UPLOAD_DIR || "uploads";
  if (!s3Configured()) {
    const destDir = path.join(process.cwd(), localDir, "tenants", tenantId, "branding");
    fs.mkdirSync(destDir, { recursive: true });
    const destPath = path.join(destDir, file.originalname);
    fs.writeFileSync(destPath, file.buffer);
    return { url: `/static/${localDir}/tenants/${tenantId}/branding/${file.originalname}`, storage: "local" };
  }

  const client = new S3Client({ region: process.env.AWS_REGION });
  const key = makeKey(tenantId, file.originalname);

  await client.send(new PutObjectCommand({
    Bucket: process.env.S3_BUCKET,
    Key: key,
    Body: file.buffer,
    ContentType: file.mimetype
  }));

  // Public URL style (works if bucket/object is public or served via CloudFront)
  const url = `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
  return { url, storage: "s3" };
}
