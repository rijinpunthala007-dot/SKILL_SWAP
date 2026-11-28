import { Router, Request, Response } from 'express';
import multer from 'multer';
import { authenticate } from '../middleware/authenticate';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary';
import { AppError } from '../utils/AppError';
import { successResponse } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

// Configure multer for memory storage so we can upload directly to Cloudinary
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

router.post(
  '/attachment',
  authenticate,
  upload.single('file'),
  asyncHandler(async (req: Request, res: Response) => {
    if (!req.file) {
      throw AppError.badRequest('No file provided');
    }

    if (!isCloudinaryConfigured) {
      throw AppError.internal('Cloudinary is not configured on the server');
    }

    const isImage = req.file.mimetype.startsWith('image/');

    // Upload to Cloudinary using a buffer stream
    // Non-image documents (PDF, DOCX, ZIP, TXT) use 'raw' so Cloudinary does not block PDF/document delivery
    const uploadToCloudinary = (buffer: Buffer): Promise<any> => {
      return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            folder: 'skillswap/attachments',
            resource_type: isImage ? 'auto' : 'raw',
            use_filename: true,
            unique_filename: true,
            filename_override: req.file!.originalname,
          },
          (error, result) => {
            if (error) return reject(error);
            resolve(result);
          }
        );
        stream.end(buffer);
      });
    };

    const result = await uploadToCloudinary(req.file.buffer);

    let type = 'other';
    if (req.file.mimetype === 'application/pdf') {
      type = 'pdf';
    } else if (result.resource_type === 'image') {
      type = 'image';
    }

    const FIVE_DAYS_MS = 5 * 24 * 60 * 60 * 1000;
    const attachment = {
      url: result.secure_url,
      type,
      name: req.file.originalname,
      size: req.file.size,
      publicId: result.public_id,
      resourceType: (result.resource_type as 'image' | 'raw' | 'video') || (isImage ? 'image' : 'raw'),
      expiresAt: new Date(Date.now() + FIVE_DAYS_MS).toISOString(),
      isExpired: false,
    };

    res.json(successResponse(attachment));
  })
);

export default router;
