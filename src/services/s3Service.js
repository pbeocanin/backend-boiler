const { S3Client, PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const multer = require("multer");
const multerS3 = require("multer-s3");
const path = require("path");
const dotenv = require("dotenv");
const { v4: uuidv4 } = require('uuid');



dotenv.config();

// ✅ Initialize S3 Client
const s3 = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
});

// ✅ Configure Multer Storage for S3 Uploads
const upload = multer({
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
const getSignedUrlForFile = async (fileKey) => {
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
const uploadFile = async (fileBuffer, fileName, mimeType) => {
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

const uploadRevision = multer({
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

module.exports = { upload, getSignedUrlForFile, uploadFile, uploadRevision };
