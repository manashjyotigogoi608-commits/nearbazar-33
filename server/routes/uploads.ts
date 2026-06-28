import express from 'express';
import multer from 'multer';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { r2Client, R2_BUCKET, R2_PUBLIC_URL } from '../config/r2';
import { verifyToken } from '../middleware/auth';
import { uploadLimiter } from '../middleware/rateLimiter';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Only images allowed'));
  }
});

router.post('/', verifyToken, uploadLimiter, upload.single('image'), async (req, res) => {
  try {
    const file = req.file;
    const { folder = 'products', entity_id, type = 'product' } = req.body;

    if (!file) return res.status(400).json({ error: 'No image uploaded' });
    if (!R2_BUCKET) return res.status(503).json({ error: 'Storage not configured' });

    const key = `${folder}/${entity_id || 'misc'}/${type}-${uuidv4()}.jpg`;

    await r2Client.send(new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
    }));

    res.json({ url: `${R2_PUBLIC_URL}/${key}`, r2_key: key, success: true });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed' });
  }
});

export default router;
