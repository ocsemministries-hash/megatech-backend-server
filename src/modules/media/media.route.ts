import { Router } from "express";
import { z } from "zod";
import { authenticateAdmin } from "@/middlewares/auth/authenticateAdmin.middleware";
import { validate } from "@/middlewares/validate";
import { buildUploadSignature } from "@/lib/storage/cloudinary";

const uploadSignatureSchema = z.object({
  folder: z
    .enum([
      "media",
      "thumbnails",
      "avatars",
      "payments",
      "documents",
      "magazine-images",
    ])
    .default("media"),
  resourceType: z.enum(["image", "video", "raw", "auto"]).default("image"),
});

export const adminMediaRouter = (): Router => {
  const router = Router();
  router.post(
    "/upload-signature",
    authenticateAdmin,
    validate(uploadSignatureSchema),
    (req, res, next) => {
      try {
        res.json({
          success: true,
          data: { upload: buildUploadSignature(req.body) },
        });
      } catch (error) {
        next(error);
      }
    },
  );
  return router;
};
