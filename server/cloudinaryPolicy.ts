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

export interface CloudinaryConfig {
  cloudName?: string;
  apiKey?: string;
  apiSecret?: string;
  imagePreset?: string;
  audioPreset?: string;
}

export function cloudinaryPresetFor(
  resourceType: CloudinaryResourceType,
  config: CloudinaryConfig,
): string {
  if (resourceType === "image") return config.imagePreset?.trim() || "";
  if (resourceType === "video") return config.audioPreset?.trim() || config.imagePreset?.trim() || "";
  return "";
}

/**
 * Images and audio/video may use an unsigned upload preset; raw documents
 * (PDF/DOCX/etc.) require signed uploads with an API key + secret.
 */
export function cloudinaryUploadAvailable(
  resourceType: CloudinaryResourceType,
  config: CloudinaryConfig,
): boolean {
  if (!config.cloudName?.trim()) return false;
  if (config.apiKey?.trim() && config.apiSecret?.trim()) return true;
  if (resourceType === "raw") return false;
  return cloudinaryPresetFor(resourceType, config).length > 0;
}
