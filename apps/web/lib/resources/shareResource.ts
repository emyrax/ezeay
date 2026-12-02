import type { ResourceType } from "../../types/community";

export const SHARE_RESOURCE_MAX_BYTES = 5 * 1024 * 1024;
export const SHARE_RESOURCE_LABEL_MAX_MB = 10;

export type ShareModalTypeOption =
  | "note"
  | "pdf"
  | "image"
  | "code"
  | "slides";

export type ShareResourceLanguage = "en" | "fr" | "zh" | "es";

const LANGUAGE_TAG_LABELS: Record<ShareResourceLanguage, string> = {
  en: "English",
  fr: "French",
  zh: "Chinese",
  es: "Spanish",
};

const ALLOWED_EXTENSIONS = new Set(["pdf", "png", "jpg", "jpeg"]);
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/jpg",
]);

export interface FileValidationCandidate {
  name: string;
  size: number;
  type?: string;
}

export function validateResourceAttachment(
  file: FileValidationCandidate,
  maxBytes = SHARE_RESOURCE_MAX_BYTES,
): { ok: true; kind: "pdf" | "image" } | { ok: false; error: string } {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  const mime = (file.type ?? "").toLowerCase();
  const allowedByExt = ALLOWED_EXTENSIONS.has(ext);
  const allowedByMime = mime !== "" && ALLOWED_MIME_TYPES.has(mime);

  if (!allowedByExt && !allowedByMime) {
    return {
      ok: false,
      error: `"${file.name}" is not supported. Choose a PDF, PNG, or JPG file.`,
    };
  }

  if (!Number.isFinite(file.size) || file.size <= 0) {
    return {
      ok: false,
      error: `"${file.name}" is empty.`,
    };
  }

  if (file.size > maxBytes) {
    const limitMb = Math.round(maxBytes / (1024 * 1024));
    return {
      ok: false,
      error: `"${file.name}" exceeds the ${limitMb} MB upload limit.`,
    };
  }

  const isPdf = ext === "pdf" || mime === "application/pdf";
  return { ok: true, kind: isPdf ? "pdf" : "image" };
}

export function mapModalTypeToResourceType(
  selectedType: ShareModalTypeOption,
  attachedFile?: FileValidationCandidate | null,
  resourceUrl?: string,
): ResourceType {
  if (attachedFile) {
    const ext = attachedFile.name.split(".").pop()?.toLowerCase() ?? "";
    const mime = (attachedFile.type ?? "").toLowerCase();
    if (ext === "pdf" || mime === "application/pdf") return "pdf";
    if (
      ext === "png" ||
      ext === "jpg" ||
      ext === "jpeg" ||
      mime.startsWith("image/")
    ) {
      return "image";
    }
  }

  if (selectedType === "note") {
    const trimmedUrl = (resourceUrl ?? "").trim().toLowerCase();
    if (trimmedUrl.endsWith(".pdf")) return "pdf";
    if (trimmedUrl) return "other";
    return "text";
  }

  if (selectedType === "pdf") return "pdf";
  if (selectedType === "image") return "image";
  return "other";
}

export function parseResourceTags(
  tagsInput: string,
  selectedType: ShareModalTypeOption,
  language: ShareResourceLanguage,
): string[] {
  const seen = new Set<string>();
  const result: string[] = [];

  const pushTag = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    result.push(clean);
  };

  for (const part of tagsInput.split(",")) {
    pushTag(part);
  }

  if (selectedType === "code" || selectedType === "slides") {
    pushTag(selectedType);
  }

  if (language !== "en") {
    pushTag(LANGUAGE_TAG_LABELS[language]);
  }

  return result.slice(0, 6);
}

export function formatResourceFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "";
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb >= 10 ? Math.round(mb) : mb.toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}
