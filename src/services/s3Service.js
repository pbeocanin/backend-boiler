import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import multer from "multer";
import multerS3 from "multer-s3";
import path from "node:path";
import dotenv from "dotenv";
import { v4 as uuidv4 } from "uuid";

dotenv.config();


export const s3 = new S3Client({
    region: process.env.AWS_REGION || process.env.AWS_DEFAULT_REGION || "eu-central-1", // pick yours
    ...(process.env.S3_ENDPOINT
        ? { // optional: local MinIO or custom endpoint
            endpoint: process.env.S3_ENDPOINT,
            forcePathStyle: true
        }
        : {}),
    ...(process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
        ? {
            credentials: {
                accessKeyId: process.env.AWS_ACCESS_KEY_ID,
                secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
            }
        }
        : {})
});

export default s3;


// ✅ Configure Multer Storage for S3 Uploads
export const upload = multer({
    storage: multerS3({
        s3,
        bucket: process.env.S3_BUCKET_NAME,
        acl: "private", // Ensure files are private
        key: (req, file, cb) => {
            const userId = req.user.userId;
            const fileExtension = path.extname(file.originalname);
            const filename = `id-images/${userId}${fileExtension}`;
            cb(null, filename);
        },
        contentType: multerS3.AUTO_CONTENT_TYPE,
    }),
});



// ✅ Function to Get a Signed URL (For Viewing Private Files)
export const getSignedUrlForFile = async (fileKey) => {
    try {
        const command = new GetObjectCommand({
            Bucket: process.env.S3_BUCKET_NAME,
            Key: fileKey,
        });

        return await getSignedUrl(s3, command, { expiresIn: 3600 }); // 1-hour expiration
    } catch (error) {
        console.error("❌ Error generating signed URL:", error);
        return null;
    }
};

// ✅ Function to Upload File Manually (Without Multer)
export const uploadFile = async (fileBuffer, fileName, mimeType) => {
    try {
        const command = new PutObjectCommand({
            Bucket: process.env.S3_BUCKET_NAME,
            Key: `id-images/${fileName}`,
            Body: fileBuffer,
            ContentType: mimeType,
            ACL: "private",
        });

        await s3.send(command);
        return `s3://${process.env.S3_BUCKET_NAME}/id-images/${fileName}`;
    } catch (error) {
        console.error("❌ Error uploading file:", error);
        return null;
    }
};

export const uploadRevision = multer({
    storage: multerS3({
        s3,
        bucket: process.env.S3_BUCKET_NAME,
        acl: 'private',
        key: (req, file, cb) => {
            const userId = req.user.userId;
            const fileExtension = path.extname(file.originalname);
            const uniqueId = uuidv4(); // 👈 Unique suffix
            const filename = `id-images/${userId}/${uniqueId}${fileExtension}`;
            cb(null, filename);
        },
        contentType: multerS3.AUTO_CONTENT_TYPE,
    }),
});
