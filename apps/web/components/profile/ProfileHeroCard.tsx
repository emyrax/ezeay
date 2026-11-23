"use client";

import { useRef } from "react";
import type { ChangeEvent, CSSProperties } from "react";
import NavIcon from "../app/NavIcon";
import { useThemeColors } from "../../hooks/useTheme";
import { withAlpha } from "../../lib/color";
import type { ApiUserProfile } from "../../lib/api";
import { AVAILABILITY_CONFIG, formatProfileDate, getInitials } from "./profileUtils";

interface ProfileHeroCardProps {
  profile: ApiUserProfile | null;
  avatarUri: string;
  avatarError: boolean;
  uploading: boolean;
  variant?: "stacked" | "row";
  onPickImage: (file: File) => void;
  onEdit: () => void;
  onSettings: () => void;
  onShare: () => void;
  onAvatarError: () => void;
}

const AVATAR_SIZE = 104;
const RING_SIZE = AVATAR_SIZE + 14;

const card: CSSProperties = {
  borderRadius: 28,
  borderWidth: 1,
  borderStyle: "solid",
  overflow: "hidden",
  boxShadow: "0 18px 28px rgba(0, 0, 0, 0.18)",
};

export default function ProfileHeroCard({
  profile,
  avatarUri,
  avatarError,
  uploading,
  variant = "stacked",
  onPickImage,
  onEdit,
  onSettings,
  onShare,
  onAvatarError,
}: ProfileHeroCardProps) {
  const theme = useThemeColors();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const isRow = variant === "row";
  const displayName = profile?.displayName || "Scholar";
  const availability = profile?.availability
    ? AVAILABILITY_CONFIG[profile.availability]
    : null;

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) onPickImage(file);
  };

  return (
    <div
      style={{
        ...card,
        background: theme.surface,
        borderColor: theme.borderLight,
      }}
    >
      <div
        style={{
          height: isRow ? 148 : 124,
          position: "relative",
          overflow: "hidden",
          background: `linear-gradient(135deg, ${theme.gradientStart}, ${theme.gradientMid}, ${theme.accent})`,
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 210,
            height: 210,
            borderRadius: 999,
            top: -110,
            right: -40,
            background: withAlpha("#FFFFFF", 0.12),
          }}
        />
        <div
          style={{
            position: "absolute",
            width: 130,
            height: 130,
            borderRadius: 999,
            bottom: -80,
            left: -20,
            background: withAlpha("#FFFFFF", 0.16),
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: withAlpha(theme.bg, 0.18),
          }}
        />
        <button
          type="button"
          onClick={onSettings}
          aria-label="Open settings"
          style={{
            position: "absolute",
            top: 14,
            right: 14,
            width: 38,
            height: 38,
            borderRadius: 19,
            border: `1px solid ${withAlpha("#FFFFFF", 0.28)}`,
            background: withAlpha(theme.bg, 0.35),
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            color: "#FFFFFF",
          }}
        >
          <NavIcon name="settings" size={20} color="#FFFFFF" />
        </button>
      </div>

      <div
        style={{
          padding: isRow ? "0 24px 22px" : "0 22px 22px",
          display: "flex",
          flexDirection: isRow ? "row" : "column",
          alignItems: isRow ? "flex-end" : "center",
          gap: isRow ? 20 : 0,
        }}
      >
        <div
          style={{
            marginTop: isRow ? -54 : -RING_SIZE / 2 - 6,
            marginBottom: isRow ? 4 : 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <div
            style={{
              position: "relative",
              width: RING_SIZE,
              height: RING_SIZE,
              borderRadius: RING_SIZE / 2,
              border: `3px solid ${theme.surface}`,
              background: theme.surface,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: `0 10px 18px ${withAlpha(theme.shadow, 0.25)}`,
            }}
          >
            <div
              style={{
                position: "absolute",
                width: RING_SIZE + 26,
                height: RING_SIZE + 26,
                borderRadius: (RING_SIZE + 26) / 2,
                background: withAlpha(theme.primary, 0.28),
                opacity: 0.55,
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Change profile photo"
              style={{
                position: "relative",
                border: "none",
                background: "transparent",
                padding: 0,
                cursor: uploading ? "progress" : "pointer",
                lineHeight: 0,
              }}
            >
              {avatarError ? (
                <span
                  style={{
                    width: AVATAR_SIZE,
                    height: AVATAR_SIZE,
                    borderRadius: AVATAR_SIZE / 2,
                    background: theme.surfaceAlt,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 34,
                    fontWeight: 800,
                    color: theme.primary,
                  }}
                >
                  {profile?.displayName ? (
                    getInitials(profile.displayName)
                  ) : (
                    <NavIcon name="profile" size={38} color={theme.textMuted} />
                  )}
                </span>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUri}
                  alt=""
                  onError={onAvatarError}
                  style={{
                    width: AVATAR_SIZE,
                    height: AVATAR_SIZE,
                    borderRadius: AVATAR_SIZE / 2,
                    objectFit: "cover",
                    background: theme.surfaceAlt,
                    display: "block",
                  }}
                />
              )}
              <span
                style={{
                  position: "absolute",
                  right: 0,
                  bottom: 0,
                  width: 30,
                  height: 30,
                  borderRadius: 15,
                  border: `2px solid ${theme.surface}`,
                  background: theme.primary,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {uploading ? (
                  <span
                    aria-hidden
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: "50%",
                      border: "2px solid rgba(255,255,255,0.4)",
                      borderTopColor: "#FFFFFF",
                      animation: "yuinx-spin 0.8s linear infinite",
                    }}
                  />
                ) : (
                  <NavIcon name="camera" size={14} color="#FFFFFF" />
                )}
              </span>
              {availability ? (
                <span
                  title={availability.label}
                  style={{
                    position: "absolute",
                    left: 2,
                    bottom: 2,
                    width: 18,
                    height: 18,
                    borderRadius: 9,
                    border: `2px solid ${theme.surface}`,
                    background: availability.color,
                  }}
                />
              ) : null}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFile}
              style={{ display: "none" }}
            />
          </div>
        </div>

        <div
          style={{
            flex: isRow ? 1 : undefined,
            width: isRow ? undefined : "100%",
            minWidth: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: isRow ? "flex-start" : "center",
            marginTop: isRow ? 0 : 12,
            paddingTop: isRow ? 16 : 0,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              flexWrap: "wrap",
              justifyContent: isRow ? "flex-start" : "center",
            }}
          >
            <h1
              style={{
                margin: 0,
                fontSize: 24,
                fontWeight: 800,
                letterSpacing: -0.3,
                color: theme.text,
                textAlign: isRow ? "left" : "center",
                lineHeight: 1.2,
              }}
            >
              {displayName}
            </h1>
            {profile?.isPro ? (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 3,
                  padding: "3px 7px",
                  borderRadius: 999,
                  background: withAlpha(theme.warning, 0.16),
                  color: theme.warning,
                  fontSize: 9,
                  fontWeight: 800,
                  letterSpacing: 0.6,
                }}
              >
                <NavIcon name="crown" size={11} color={theme.warning} />
                PRO
              </span>
            ) : null}
          </div>

          <p
            style={{
              margin: "4px 0 0",
              fontSize: 14,
              fontWeight: 500,
              textAlign: isRow ? "left" : "center",
              color: profile?.headline ? theme.textSecondary : theme.textMuted,
            }}
          >
            {profile?.headline ||
              "Add a headline so people know what you are learning."}
          </p>

          {profile?.bio ? (
            <p
              style={{
                margin: "10px 0 0",
                fontSize: 13,
                lineHeight: 1.5,
                textAlign: isRow ? "left" : "center",
                color: theme.textSecondary,
                maxWidth: 520,
                display: "-webkit-box",
                WebkitLineClamp: isRow ? 3 : 4,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {profile.bio}
            </p>
          ) : null}

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 8,
              justifyContent: isRow ? "flex-start" : "center",
              marginTop: 12,
            }}
          >
            {profile?.location ? (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  maxWidth: 260,
                  fontSize: 12,
                  fontWeight: 500,
                  color: theme.textMuted,
                }}
              >
                <NavIcon name="pin" size={13} color={theme.textMuted} />
                {profile.location}
              </span>
            ) : null}
            {profile?.createdAt ? (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 5,
                  fontSize: 12,
                  fontWeight: 500,
                  color: theme.textMuted,
                }}
              >
                <NavIcon name="sparkles" size={13} color={theme.textMuted} />
                Joined {formatProfileDate(profile.createdAt, "recently")}
              </span>
            ) : null}
          </div>

          {availability ? (
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                padding: "5px 10px",
                borderRadius: 999,
                border: `1px solid ${withAlpha(availability.color, 0.32)}`,
                background: withAlpha(availability.color, 0.12),
                color: availability.color,
                fontSize: 11,
                fontWeight: 700,
                marginTop: 12,
              }}
            >
              <NavIcon
                name={availability.icon}
                size={12}
                color={availability.color}
              />
              {availability.label}
            </span>
          ) : null}

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: isRow ? "flex-start" : "center",
              gap: 8,
              marginTop: 18,
              width: "100%",
            }}
          >
            <button
              type="button"
              onClick={onEdit}
              aria-label="Edit profile"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                padding: "10px 18px",
                borderRadius: 999,
                border: "none",
                background: `linear-gradient(135deg, ${theme.primary}, ${theme.accent})`,
                color: "#FFFFFF",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <NavIcon name="pencil" size={16} color="#FFFFFF" />
              Edit profile
            </button>

            <button
              type="button"
              onClick={onShare}
              aria-label="Share profile"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                padding: "10px 16px",
                borderRadius: 999,
                border: `1px solid ${theme.borderLight}`,
                background: theme.surfaceAlt,
                color: theme.text,
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <NavIcon name="share" size={16} color={theme.text} />
              Share
            </button>

            <button
              type="button"
              onClick={onSettings}
              aria-label="Open settings"
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                padding: "10px 16px",
                borderRadius: 999,
                border: `1px solid ${theme.borderLight}`,
                background: theme.surfaceAlt,
                color: theme.text,
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <NavIcon name="settings" size={16} color={theme.text} />
              Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
