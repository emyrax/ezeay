export type CloudinaryResourceType = "image" | "video" | "raw";

const MB = 1024 * 1024;

export const CLOUDINARY_IMAGE_MAX_BYTES = 10 * MB;
export const CLOUDINARY_RAW_MAX_BYTES = 10 * MB;
export const CLOUDINARY_VIDEO_MAX_BYTES = 100 * MB;

const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif"]);
const VIDEO_EXTS = new Set([".m4a", ".mp4", ".mp3", ".wav"]);

export function resourceTypeForExtension(extension: string): CloudinaryResourceType {
  const ext = extension.toLowerCase();
  if (IMAGE_EXTS.has(ext)) return "image";
  if (VIDEO_EXTS.has(ext)) return "video";
  return "raw";
}

export function maxUploadBytesForResource(resourceType: CloudinaryResourceType): number {
  if (resourceType === "video") return CLOUDINARY_VIDEO_MAX_BYTES;
  if (resourceType === "image") return CLOUDINARY_IMAGE_MAX_BYTES;
  return CLOUDINARY_RAW_MAX_BYTES;
}
