import { MessageModel } from '../models/Message.model';
import { cloudinary, isCloudinaryConfigured } from '../config/cloudinary';
import { logger } from '../config/logger';

const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

/**
 * Deletes expired chat attachments from Cloudinary and marks them expired in MongoDB.
 */
export async function cleanupExpiredAttachments(): Promise<void> {
  try {
    const now = new Date();
    const expiredMessages = await MessageModel.find({
      'attachment.url': { $exists: true, $ne: '' },
      'attachment.isExpired': { $ne: true },
      'attachment.expiresAt': { $lte: now },
    }).select('_id attachment');

    if (expiredMessages.length === 0) return;

    let cleanedCount = 0;

    for (const msg of expiredMessages) {
      try {
        if (isCloudinaryConfigured && msg.attachment?.publicId) {
          await cloudinary.uploader.destroy(msg.attachment.publicId, {
            resource_type: msg.attachment.resourceType || 'image',
          });
        }

        await MessageModel.updateOne(
          { _id: msg._id },
          {
            $set: {
              'attachment.isExpired': true,
              'attachment.url': '',
            },
          }
        );
        cleanedCount += 1;
      } catch (err) {
        logger.warn({ err, messageId: msg._id }, 'Failed to clean up expired attachment');
      }
    }

    if (cleanedCount > 0) {
      logger.info({ cleanedCount }, 'Cleaned up expired chat attachments');
    }
  } catch (error) {
    logger.error({ error }, 'Error running expired attachment cleanup');
  }
}

/**
 * Runs attachment cleanup immediately on startup and schedules it every 6 hours.
 */
export function startAttachmentCleanupScheduler(): ReturnType<typeof setInterval> {
  void cleanupExpiredAttachments();
  const timer = setInterval(() => {
    void cleanupExpiredAttachments();
  }, SIX_HOURS_MS);
  timer.unref();
  return timer;
}
