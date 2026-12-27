"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, CSSProperties, DragEvent } from "react";
import { useAuth } from "@clerk/nextjs";
import { friendlyError, webApi } from "../../lib/api";
import {
  formatResourceFileSize,
  mapModalTypeToResourceType,
  parseResourceTags,
  validateResourceAttachment,
  type ShareModalTypeOption,
  type ShareResourceLanguage,
} from "../../lib/resources/shareResource";
import type { ExploreResourcePost } from "../../types/community";
import {
  Close3DCircleButton,
  CloudUpload3DIcon,
  Globe3DLanguageIcon,
  ResourceFolderTabHeaderCutout,
  ResourceModal3DDefs,
  Rocket3DShareIcon,
} from "./ResourceModal3DSvg";

const LEVEL_OPTIONS = [
  "All levels",
  "Beginner",
  "Intermediate",
  "Advanced",
] as const;

const RESOURCE_TYPE_OPTIONS: { value: ShareModalTypeOption; label: string }[] = [
  { value: "note", label: "Note / text" },
  { value: "pdf", label: "PDF Document" },
  { value: "image", label: "Image / Diagram" },
  { value: "code", label: "Code / Repo" },
  { value: "slides", label: "Slides / Deck" },
];

const LANGUAGE_OPTIONS: { value: ShareResourceLanguage; label: string }[] = [
  { value: "en", label: "English" },
  { value: "fr", label: "French" },
  { value: "zh", label: "Chinese" },
  { value: "es", label: "Spanish" },
];

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const commaIndex = result.indexOf(",");
      if (commaIndex === -1) {
        reject(new Error("Couldn't read the selected file."));
        return;
      }
      resolve(result.slice(commaIndex + 1));
    };
    reader.onerror = () => reject(new Error("Couldn't read the selected file."));
    reader.readAsDataURL(file);
  });
}

export interface ShareResourceModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (post?: ExploreResourcePost) => void;
}

const recessedPillStyle: CSSProperties = {
  width: "100%",
  borderRadius: 9999,
  background: "linear-gradient(180deg, #D5DFDD 0%, #F4F7F6 100%)",
  border: "1px solid #BFCBC9",
  boxShadow: "inset 0 2px 5px rgba(16, 32, 36, 0.14)",
  padding: "9px 16px",
  fontSize: 13,
  color: "#102024",
  outline: "none",
  boxSizing: "border-box",
};

const selectFieldStyle: CSSProperties = {
  width: "100%",
  borderRadius: 12,
  background: "#EEF2F1",
  border: "1px solid #8FA19E",
  padding: "9px 14px",
  fontSize: 13.5,
  color: "#102024",
  outline: "none",
  cursor: "pointer",
  boxSizing: "border-box",
};

const fieldLabelStyle: CSSProperties = {
  display: "block",
  fontSize: 12.5,
  fontWeight: 700,
  color: "#102024",
  marginBottom: 6,
};

export default function ShareResourceModal({
  open,
  onClose,
  onCreated,
}: ShareResourceModalProps) {
  const { getToken } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [resourceType, setResourceType] = useState<ShareModalTypeOption>("note");
  const [level, setLevel] = useState<string>("All levels");
  const [resourceUrl, setResourceUrl] = useState("");
  const [language, setLanguage] = useState<ShareResourceLanguage>("en");
  const [tagsInput, setTagsInput] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setSummary("");
    setResourceType("note");
    setLevel("All levels");
    setResourceUrl("");
    setLanguage("en");
    setTagsInput("");
    setSelectedFiles([]);
    setIsDragging(false);
    setError(null);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const acceptFiles = (incoming: FileList | null) => {
    if (!incoming || incoming.length === 0) return;
    const nextValid: File[] = [];
    for (const file of Array.from(incoming)) {
      const check = validateResourceAttachment({
        name: file.name,
        size: file.size,
        type: file.type,
      });
      if (!check.ok) {
        setError(check.error);
        return;
      }
      nextValid.push(file);
    }
    setError(null);
    setSelectedFiles(nextValid);
    const primary = nextValid[0];
    if (primary) {
      const ext = primary.name.split(".").pop()?.toLowerCase() ?? "";
      if (ext === "pdf" || primary.type === "application/pdf") {
        setResourceType("pdf");
      } else if (
        ext === "png" ||
        ext === "jpg" ||
        ext === "jpeg" ||
        primary.type.startsWith("image/")
      ) {
        setResourceType("image");
      }
    }
  };

  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    acceptFiles(event.target.files);
    event.target.value = "";
  };

  const handleFileDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    acceptFiles(event.dataTransfer.files);
  };

  const removeFileAt = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmitResource = async () => {
    const trimmedTitle = title.trim();
    const trimmedSummary = summary.trim();
    const trimmedUrl = resourceUrl.trim();
    const primaryFile = selectedFiles[0] ?? null;

    if (!trimmedTitle) {
      setError("Give your resource a title.");
      return;
    }

    if (!trimmedSummary && !trimmedUrl && !primaryFile) {
      setError("Add a summary, a resource URL, or attach a PDF/image file.");
      return;
    }

    if (trimmedUrl) {
      try {
        new URL(trimmedUrl);
      } catch {
        setError("Enter a valid resource URL starting with https:// or http://.");
        return;
      }
    }

    const canonicalType = mapModalTypeToResourceType(
      resourceType,
      primaryFile
        ? { name: primaryFile.name, size: primaryFile.size, type: primaryFile.type }
        : null,
      trimmedUrl,
    );

    if (canonicalType === "text" && !trimmedSummary) {
      setError("Add a short summary for this note.");
      return;
    }

    if (canonicalType !== "text" && !trimmedUrl && !primaryFile) {
      setError("Attach a PDF/image file or add a Resource URL for this type.");
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const token = await getToken();
      if (!token) throw new Error("Your session expired. Sign in again.");

      let finalStorageUrl = trimmedUrl;
      const fileName = primaryFile?.name ?? (canonicalType === "text" ? "note.txt" : "resource-link");
      let fileSizeBytes = primaryFile?.size ?? 0;
      const mimeType =
        primaryFile?.type ||
        (canonicalType === "text"
          ? "text/plain"
          : canonicalType === "pdf"
            ? "application/pdf"
            : "application/octet-stream");
      let previewUrl: string | undefined;

      if (primaryFile) {
        const base64 = await readFileAsBase64(primaryFile);
        const isImage =
          canonicalType === "image" || primaryFile.type.startsWith("image/");

        if (isImage) {
          try {
            const uploaded = await webApi.community.uploadThreadImage(
              { base64, mimeType: primaryFile.type || "image/png" },
              token,
            );
            finalStorageUrl = uploaded.secure_url;
          } catch {
            const uploaded = await webApi.community.uploadThreadAttachment(
              { base64, filename: primaryFile.name },
              token,
            );
            finalStorageUrl = uploaded.url;
            fileSizeBytes = uploaded.size || primaryFile.size;
          }
          previewUrl = finalStorageUrl;
        } else {
          const uploaded = await webApi.community.uploadThreadAttachment(
            { base64, filename: primaryFile.name },
            token,
          );
          finalStorageUrl = uploaded.url;
          fileSizeBytes = uploaded.size || primaryFile.size;
        }
      }

      const resolvedSummary =
        trimmedSummary ||
        (primaryFile
          ? `Shared ${primaryFile.name} with the learning camp.`
          : `Shared resource link for ${trimmedTitle}.`);

      let challengeData: {
        hook?: string;
        challengeType?: string;
        challengePrompt?: string;
        challengeOptions?: string[];
        correctChoiceIndex?: number;
        revealText?: string;
        shareCopy?: string;
      } = {};

      try {
        challengeData = await webApi.community.generateResourceChallenge(
          {
            title: trimmedTitle,
            summary: resolvedSummary,
            resourceType: canonicalType,
          },
          token,
        );
      } catch {
        challengeData = {
          hook: resolvedSummary.slice(0, 120) || trimmedTitle,
          challengeType: "multiple-choice",
          challengePrompt: `What is the key takeaway from ${trimmedTitle}?`,
          challengeOptions: [
            "Core concept pattern",
            "Passive memorization",
            "Trial and error",
          ],
          correctChoiceIndex: 0,
          revealText: resolvedSummary,
          shareCopy: `Check out ${trimmedTitle} on Yuinx`,
        };
      }

      const extraSummaryNames =
        selectedFiles.length > 1
          ? ` (includes ${selectedFiles
              .slice(1)
              .map((f) => f.name)
              .join(", ")})`
          : "";

      const result = await webApi.community.createResource(
        {
          title: trimmedTitle,
          summary: `${resolvedSummary}${extraSummaryNames}`.slice(0, 1000),
          hook: challengeData.hook || resolvedSummary.slice(0, 120) || trimmedTitle,
          challengeType: challengeData.challengeType || "multiple-choice",
          challengePrompt:
            challengeData.challengePrompt ||
            `What is the key takeaway from ${trimmedTitle}?`,
          challengeOptions: challengeData.challengeOptions || [
            "Core concept pattern",
            "Passive memorization",
            "Trial and error",
          ],
          correctChoiceIndex: challengeData.correctChoiceIndex ?? 0,
          revealText: challengeData.revealText || resolvedSummary,
          shareCopy: challengeData.shareCopy || `Check out ${trimmedTitle} on Yuinx`,
          resourceType: canonicalType,
          fileName,
          fileSizeBytes,
          mimeType,
          storageUrl: canonicalType === "text" && !primaryFile && !trimmedUrl ? "" : finalStorageUrl,
          previewUrl,
          previewText: canonicalType === "text" ? resolvedSummary : undefined,
          tags: parseResourceTags(tagsInput, resourceType, language),
          difficulty: level === "All levels" ? "All Levels" : level,
          language,
        },
        token,
      );

      onCreated(result.post);
      onClose();
    } catch (err) {
      setError(friendlyError(err, "Couldn't share this resource."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-resource-modal-title"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 95,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "rgba(10, 34, 38, 0.46)",
        backdropFilter: "blur(3px)",
        WebkitBackdropFilter: "blur(3px)",
        padding: 16,
      }}
    >
      <ResourceModal3DDefs />

      <div
        onClick={(event) => event.stopPropagation()}
        className="dialog-pop"
        style={{
          position: "relative",
          width: "min(94vw, 660px)",
          maxHeight: "90vh",
          overflowY: "auto",
          borderRadius: 24,
          background: "#EEF2F1",
          boxShadow: "0 24px 60px rgba(6, 28, 32, 0.45)",
        }}
      >
        <ResourceFolderTabHeaderCutout />

        <div className="share-resource-body">
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 16,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <h2
                id="share-resource-modal-title"
                style={{
                  margin: 0,
                  fontSize: 26,
                  fontWeight: 800,
                  letterSpacing: -0.6,
                  color: "#102024",
                  lineHeight: 1.2,
                }}
              >
                Share a resource
              </h2>
              <p
                style={{
                  margin: "4px 0 0",
                  fontSize: 13.5,
                  color: "#3E5054",
                  lineHeight: 1.45,
                }}
              >
                Notes, PDFs, and images help the whole camp level up.
              </p>
            </div>

            <Close3DCircleButton onClick={onClose} />
          </div>

          <div style={{ marginTop: 16 }}>
            <label htmlFor="share-resource-title" style={fieldLabelStyle}>
              Title
            </label>
            <input
              id="share-resource-title"
              type="text"
              value={title}
              maxLength={200}
              onChange={(event) => {
                setTitle(event.target.value);
                if (error) setError(null);
              }}
              placeholder="e.g. Photosynthesis cheat sheet"
              style={{
                ...recessedPillStyle,
                fontFamily:
                  'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
              }}
            />
          </div>

          <div style={{ marginTop: 14 }}>
            <label htmlFor="share-resource-summary" style={fieldLabelStyle}>
              Summary
            </label>
            <textarea
              id="share-resource-summary"
              rows={2}
              value={summary}
              maxLength={1000}
              onChange={(event) => {
                setSummary(event.target.value);
                if (error) setError(null);
              }}
              placeholder="What will learners take away?"
              style={{
                width: "100%",
                borderRadius: 12,
                background: "#DCE4E2",
                border: "1px solid #C4D0CE",
                padding: "10px 14px",
                fontSize: 13.5,
                color: "#102024",
                fontFamily: "inherit",
                outline: "none",
                resize: "vertical",
                boxSizing: "border-box",
                display: "block",
              }}
            />
          </div>

          <div className="share-resource-meta-grid">
            <div>
              <label htmlFor="share-resource-type" style={fieldLabelStyle}>
                Type
              </label>
              <select
                id="share-resource-type"
                value={resourceType}
                onChange={(event) =>
                  setResourceType(event.target.value as ShareModalTypeOption)
                }
                style={selectFieldStyle}
              >
                {RESOURCE_TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="share-resource-level" style={fieldLabelStyle}>
                Level
              </label>
              <select
                id="share-resource-level"
                value={level}
                onChange={(event) => setLevel(event.target.value)}
                style={selectFieldStyle}
              >
                {LEVEL_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="share-resource-url" style={fieldLabelStyle}>
                Resource URL (Optional)
              </label>
              <input
                id="share-resource-url"
                type="url"
                value={resourceUrl}
                onChange={(event) => {
                  setResourceUrl(event.target.value);
                  if (error) setError(null);
                }}
                placeholder="e.g., https://drive.google.com/..."
                style={recessedPillStyle}
              />
            </div>

            <div>
              <label htmlFor="share-resource-language" style={fieldLabelStyle}>
                Language
              </label>
              <div
                style={{
                  position: "relative",
                  display: "flex",
                  alignItems: "center",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    left: 12,
                    display: "inline-flex",
                    alignItems: "center",
                    pointerEvents: "none",
                  }}
                >
                  <Globe3DLanguageIcon size={18} />
                </span>
                <select
                  id="share-resource-language"
                  value={language}
                  onChange={(event) =>
                    setLanguage(event.target.value as ShareResourceLanguage)
                  }
                  style={{
                    ...selectFieldStyle,
                    paddingLeft: 38,
                  }}
                >
                  {LANGUAGE_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 14 }}>
            <label htmlFor="share-resource-tags" style={fieldLabelStyle}>
              Tags (comma separated)
            </label>
            <input
              id="share-resource-tags"
              type="text"
              value={tagsInput}
              onChange={(event) => setTagsInput(event.target.value)}
              placeholder="biology, WAEC, revision"
              style={recessedPillStyle}
            />
          </div>

          <div style={{ marginTop: 14 }}>
            <label style={fieldLabelStyle}>
              Attach files (PDF, PNG, JPG, up to 10MB)
            </label>
            <div
              className="share-resource-dropzone"
              data-dragging={isDragging ? "true" : "false"}
              onDragOver={(event) => {
                event.preventDefault();
                if (!isDragging) setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleFileDrop}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                  flex: "1 1 200px",
                  minWidth: 0,
                  flexWrap: "wrap",
                }}
              >
                <CloudUpload3DIcon size={44} />

                {selectedFiles.length > 0 ? (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6, minWidth: 0 }}>
                    {selectedFiles.map((file, index) => (
                      <span
                        key={`${file.name}-${index}`}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          padding: "4px 10px",
                          borderRadius: 9999,
                          background: "#FFFFFF",
                          border: "1px solid #B6C5C3",
                          fontSize: 12,
                          fontWeight: 600,
                          color: "#102024",
                          maxWidth: "100%",
                        }}
                      >
                        <span
                          style={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            maxWidth: 180,
                          }}
                        >
                          {file.name} ({formatResourceFileSize(file.size)})
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFileAt(index)}
                          aria-label={`Remove ${file.name}`}
                          style={{
                            border: "none",
                            background: "transparent",
                            color: "#5C6F73",
                            fontSize: 14,
                            lineHeight: 1,
                            cursor: "pointer",
                            padding: 0,
                          }}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                ) : null}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                multiple
                onChange={handleFileSelect}
                style={{ display: "none" }}
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                style={{
                  padding: "7px 16px",
                  borderRadius: 8,
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: "#102024",
                  background: "#EEF2F1",
                  border: "1px solid #7E918E",
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                Browse
              </button>
            </div>
          </div>

          {error ? (
            <div
              role="alert"
              style={{
                marginTop: 12,
                padding: "8px 12px",
                borderRadius: 10,
                background: "#FEE2E2",
                border: "1px solid #FCA5A5",
                color: "#991B1B",
                fontSize: 12.5,
                fontWeight: 600,
              }}
            >
              {error}
            </div>
          ) : null}

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "flex-end",
              gap: 12,
              marginTop: 20,
            }}
          >
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: "9px 24px",
                borderRadius: 9999,
                fontSize: 13.5,
                fontWeight: 500,
                color: "#102024",
                background: "#EEF2F1",
                border: "1px solid #7E918E",
                cursor: "pointer",
              }}
            >
              Cancel
            </button>

            <button
              type="button"
              disabled={isSubmitting || !title.trim()}
              onClick={() => void handleSubmitResource()}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "9px 22px",
                borderRadius: 9999,
                border: "none",
                borderTop: "1px solid rgba(255, 255, 255, 0.4)",
                background: "linear-gradient(180deg, #206870 0%, #083036 100%)",
                color: "#FFFFFF",
                fontSize: 13.5,
                fontWeight: 600,
                cursor: isSubmitting ? "wait" : !title.trim() ? "not-allowed" : "pointer",
                opacity: isSubmitting || !title.trim() ? 0.55 : 1,
                boxShadow: "0 6px 16px rgba(8, 48, 54, 0.35)",
              }}
            >
              <span>{isSubmitting ? "Sharing..." : "Share resource"}</span>
              <Rocket3DShareIcon size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
