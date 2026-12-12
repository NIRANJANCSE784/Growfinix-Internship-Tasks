import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { v2 as cloudinary } from "cloudinary";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOADS_DIR = path.resolve(__dirname, "../uploads");

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

export function getActiveProvider() {
  if (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    return "cloudinary";
  }
  if (
    process.env.AWS_S3_BUCKET &&
    process.env.AWS_ACCESS_KEY_ID &&
    process.env.AWS_SECRET_ACCESS_KEY
  ) {
    return "aws-s3";
  }
  return "local-bucket";
}

/**
 * Upload an image buffer to Cloudinary, AWS S3, or local disk bucket fallback.
 */
export async function uploadImageToBucket(file, baseUrl) {
  const provider = getActiveProvider();

  if (provider === "cloudinary") {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: "growfinix-real-estate", resource_type: "image" },
        (err, res) => (err ? reject(err) : resolve(res))
      );
      stream.end(file.buffer);
    });

    return {
      imageUrl: result.secure_url,
      storageProvider: "Cloudinary",
    };
  }

  if (provider === "aws-s3") {
    const region = process.env.AWS_REGION || "ap-south-1";
    const bucket = process.env.AWS_S3_BUCKET;
    const s3 = new S3Client({ region });
    const safeName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const key = `properties/${safeName}`;

    await s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      })
    );

    return {
      imageUrl: `https://${bucket}.s3.${region}.amazonaws.com/${key}`,
      storageProvider: "AWS S3",
    };
  }

  // Local bucket fallback so image upload works out-of-the-box without external keys
  const ext = path.extname(file.originalname) || ".png";
  const filename = `prop-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
  const targetPath = path.join(UPLOADS_DIR, filename);
  fs.writeFileSync(targetPath, file.buffer);

  return {
    imageUrl: `${baseUrl}/uploads/${filename}`,
    storageProvider: "Local Storage Bucket",
  };
}
