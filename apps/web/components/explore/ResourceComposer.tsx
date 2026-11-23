"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { useAuth } from "@clerk/nextjs";
import NavIcon from "../app/NavIcon";
import { friendlyError, webApi } from "../../lib/api";
import { useThemeColors } from "../../hooks/useTheme";
import type { ResourceType } from "../../types/community";

const RESOURCE_TYPES: { value: ResourceType; label: string }[] = [
  { value: "text", label: "Note / text" },
  { value: "handwritten", label: "Handwritten" },
  { value: "pdf", label: "PDF" },
  { value: "image", label: "Image" },
  { value: "audio", label: "Audio" },
  { value: "other", label: "Other" },
];

interface ResourceComposerProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export default function ResourceComposer({
  open,
  onClose,
  onCreated,
}: ResourceComposerProps) {
  const { getToken } = useAuth();
  const theme = useThemeColors();

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [resourceType, setResourceType] = useState<ResourceType>("text");
  const [storageUrl, setStorageUrl] = useState("");
  const [tags, setTags] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setSummary("");
    setResourceType("text");
    setStorageUrl("");
    setTags("");
    setDifficulty("");
    setError(null);
  }, [open]);

  if (!open) return null;

  const handleSubmit = async () => {
    const trimmedTitle = title.trim();
    const trimmedSummary = summary.trim();
    const trimmedUrl = storageUrl.trim();
    if (!trimmedTitle) {
      setError("Give your resource a title.");
      return;
    }
    if (resourceType === "text" && !trimmedSummary) {
      setError("Add a short summary for this note.");
      return;
    }
    if (resourceType !== "text" && !trimmedUrl) {
      setError("Add a link to the file.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const token = await getToken();
      if (!token) throw new Error("Your session expired. Sign in again.");
      await webApi.community.createResource(
        {
          title: trimmedTitle,
          summary: trimmedSummary,
          hook: trimmedSummary.slice(0, 120) || trimmedTitle,
          challengeType: "multiple-choice",
          challengePrompt: `What is the key takeaway from ${trimmedTitle}?`,
          challengeOptions: [
            "Core concept pattern",
            "Passive memorization",
            "Trial and error",
          ],
          correctChoiceIndex: 0,
          revealText: trimmedSummary || trimmedTitle,
          shareCopy: `Check out ${trimmedTitle} on Yuinx`,
          resourceType,
          fileName:
            resourceType === "text" ? "note.txt" : "resource-file",
          fileSizeBytes: 0,
          mimeType:
            resourceType === "text" ? "text/plain" : "application/octet-stream",
          storageUrl: resourceType === "text" ? "" : trimmedUrl,
          previewText: resourceType === "text" ? trimmedSummary : undefined,
          tags: tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
            .slice(0, 5),
          difficulty: difficulty.trim() || undefined,
        },
        token,
      );
      onCreated();
      onClose();
    } catch (err) {
      setError(friendlyError(err, "Couldn't share this resource."));
    } finally {
      setSubmitting(false);
    }
  };

  const field: CSSProperties = {
    width: "100%",
    borderRadius: 12,
    border: `1px solid ${theme.border}`,
    background: theme.surfaceAlt,
    color: theme.text,
    padding: "10px 12px",
    fontSize: 13,
    fontFamily: "inherit",
    outline: "none",
  };

  const label: CSSProperties = {
    display: "block",
    marginBottom: 6,
    color: theme.textSecondary,
    fontSize: 11,
    fontWeight: 700,
  };

  return (
    <div
      role="dialog"
      aria-modal
      aria-label="Share a resource"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 90,
        background: "rgba(2,6,23,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 540,
          maxHeight: "88vh",
          overflowY: "auto",
          background: theme.surface,
          border: `1px solid ${theme.border}`,
          borderRadius: 20,
          padding: 20,
          boxShadow: "0 24px 48px rgba(0,0,0,0.35)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 14,
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                color: theme.text,
                fontSize: 18,
                fontWeight: 800,
              }}
            >
              Share a resource
            </h2>
            <p
              style={{
                margin: "4px 0 0",
                color: theme.textMuted,
                fontSize: 12,
              }}
            >
              Notes, PDFs, and images help the whole camp level up.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              border: `1px solid ${theme.border}`,
              background: theme.surfaceAlt,
              color: theme.textSecondary,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <NavIcon name="close" size={15} color={theme.textSecondary} />
          </button>
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          <div>
            <label style={label} htmlFor="resource-title">
              Title
            </label>
            <input
              id="resource-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={200}
              placeholder="e.g. Photosynthesis cheat sheet"
              style={field}
            />
          </div>

          <div>
            <label style={label} htmlFor="resource-summary">
              Summary
            </label>
            <textarea
              id="resource-summary"
              value={summary}
              onChange={(event) => setSummary(event.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="What will learners take away?"
              style={{ ...field, resize: "vertical" }}
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
            }}
          >
            <div>
              <label style={label} htmlFor="resource-type">
                Type
              </label>
              <select
                id="resource-type"
                value={resourceType}
                onChange={(event) =>
                  setResourceType(event.target.value as ResourceType)
                }
                style={field}
              >
                {RESOURCE_TYPES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={label} htmlFor="resource-difficulty">
                Level
              </label>
              <input
                id="resource-difficulty"
                value={difficulty}
                onChange={(event) => setDifficulty(event.target.value)}
                placeholder="All levels"
                style={field}
              />
            </div>
          </div>

          {resourceType !== "text" ? (
            <div>
              <label style={label} htmlFor="resource-url">
                File link
              </label>
              <input
                id="resource-url"
                value={storageUrl}
                onChange={(event) => setStorageUrl(event.target.value)}
                placeholder="https://…"
                style={field}
              />
            </div>
          ) : null}

          <div>
            <label style={label} htmlFor="resource-tags">
              Tags (comma separated)
            </label>
            <input
              id="resource-tags"
              value={tags}
              onChange={(event) => setTags(event.target.value)}
              placeholder="biology, WAEC, revision"
              style={field}
            />
          </div>

          {error ? (
            <p
              style={{
                margin: 0,
                color: theme.danger,
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {error}
            </p>
          ) : null}

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 8,
              marginTop: 4,
            }}
          >
            <button
              type="button"
              onClick={onClose}
              style={{
                minHeight: 40,
                padding: "0 16px",
                borderRadius: 12,
                border: `1px solid ${theme.border}`,
                background: "transparent",
                color: theme.textSecondary,
                fontSize: 12,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleSubmit()}
              disabled={submitting}
              style={{
                minHeight: 40,
                padding: "0 18px",
                borderRadius: 12,
                border: "none",
                background: theme.primary,
                color: "#FFFFFF",
                fontSize: 12,
                fontWeight: 800,
                cursor: submitting ? "wait" : "pointer",
                opacity: submitting ? 0.7 : 1,
              }}
            >
              {submitting ? "Sharing…" : "Share resource"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
