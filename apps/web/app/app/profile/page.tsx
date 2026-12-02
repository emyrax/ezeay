"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { useAuth, useClerk } from "@clerk/nextjs";
import ProfileCompletionCard from "../../../components/profile/ProfileCompletionCard";
import ProfileHeroCard from "../../../components/profile/ProfileHeroCard";
import ProfileInfoSection from "../../../components/profile/ProfileInfoSection";
import ProfileProgressPanel from "../../../components/profile/ProfileProgressPanel";
import ProfileSignOutCard from "../../../components/profile/ProfileSignOutCard";
import ProfileSkillsPanel from "../../../components/profile/ProfileSkillsPanel";
import ProfileStatCard from "../../../components/profile/ProfileStatCard";
import ProfileTabs, {
  type ProfileTabItem,
} from "../../../components/profile/ProfileTabs";
import FolderCard from "../../../components/camp/FolderCard";
import { CampHeaderIcon3D } from "../../../components/camp/CampIcons3D";
import { useRegisterSidebarSubNav } from "../../../components/camp/SidebarSubNavContext";
import { ProfileSubNavPanel } from "../../../components/camp/SidebarSubNavPanels";
import { useProfile } from "../../../lib/profile";
import { webApi } from "../../../lib/api";
import { getAvatarUrl } from "../../../lib/dicebear";
import { useThemeColors } from "../../../hooks/useTheme";
import { useResponsive } from "../../../hooks/useResponsive";
import { useTabBarInset } from "../../../hooks/useTabBarInset";
import { useCheckInStore } from "../../../store/checkInStore";
import { useUserTrophyStore } from "../../../store/userTrophyStore";
import { withAlpha } from "../../../lib/color";

interface Toast {
  message: string;
  tone: "success" | "error";
}

const page: CSSProperties = {
  width: "100%",
  maxWidth: 1180,
  margin: "0 auto",
};

const layout: CSSProperties = {
  width: "100%",
  display: "flex",
  alignItems: "flex-start",
  gap: 24,
};

const rail: CSSProperties = {
  width: 340,
  flexShrink: 0,
  display: "flex",
  flexDirection: "column",
  gap: 16,
};

const main: CSSProperties = {
  flex: 1,
  minWidth: 0,
  display: "flex",
  flexDirection: "column",
  gap: 16,
};

const editHeader: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: 4,
};

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        reject(new Error("Could not read the selected image."));
        return;
      }
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => {
      reject(reader.error ?? new Error("Could not read the selected image."));
    };
    reader.readAsDataURL(file);
  });
}

export default function ProfilePage() {
  const { getToken } = useAuth();
  const { signOut } = useClerk();
  const { profile, loading, save } = useProfile();
  const theme = useThemeColors();
  const { width } = useResponsive();
  const tabBarInset = useTabBarInset(98);

  const trophies = useUserTrophyStore((s) => s.trophies);
  const fetchTrophies = useUserTrophyStore((s) => s.fetchTrophies);
  const currentStreak = useCheckInStore((s) => s.currentStreak);
  const loadCheckIn = useCheckInStore((s) => s.load);

  const [uploading, setUploading] = useState(false);
  const [failedAvatarUri, setFailedAvatarUri] = useState<string | null>(null);
  const [startEditing, setStartEditing] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [toast, setToast] = useState<Toast | null>(null);

  const isDesktop = width >= 1024;
  const isTablet = width >= 768 && width < 1024;

  const avatarUri =
    profile?.photoURL || getAvatarUrl(profile?.email || "default");
  const avatarError = failedAvatarUri === avatarUri;

  const skillCount =
    (profile?.skills?.length ?? 0) + (profile?.tradeSkills?.length ?? 0);
  const courseCount = profile?.courses?.length ?? 0;

  const tabs = useMemo<ProfileTabItem[]>(
    () => [
      { key: "info", label: "Info", icon: "profile" },
      {
        key: "skills",
        label: "Skills",
        icon: "briefcase",
        count: skillCount,
      },
      {
        key: "progress",
        label: "Progress",
        icon: "activity",
        count: courseCount,
      },
    ],
    [skillCount, courseCount],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const uid = profile?.uid;
  useEffect(() => {
    if (!uid) return;
    const trophyState = useUserTrophyStore.getState();
    if (!trophyState.loaded && !trophyState.loading) {
      fetchTrophies(uid, getToken);
    }
    const checkInState = useCheckInStore.getState();
    if (!checkInState.loaded) {
      loadCheckIn(uid, getToken);
    }
  }, [uid, getToken, fetchTrophies, loadCheckIn]);

  const openEditor = useCallback(() => setStartEditing(true), []);

  useRegisterSidebarSubNav(
    () => (
      <ProfileSubNavPanel
        activeTab={activeTab}
        editing={startEditing}
        onSelectTab={(idx) => {
          setStartEditing(false);
          setActiveTab(idx);
        }}
        onEditProfile={openEditor}
      />
    ),
    [activeTab, startEditing, openEditor],
    { variant: "dark" },
  );

  const handlePickImage = useCallback(
    async (file: File) => {
      if (!profile) return;
      if (!file.type.startsWith("image/")) {
        setToast({ message: "Please choose an image file.", tone: "error" });
        return;
      }
      if (file.size > 25 * 1024 * 1024) {
        setToast({
          message: "That image is too large. Choose one under 25 MB.",
          tone: "error",
        });
        return;
      }

      setUploading(true);
      try {
        const base64 = await readFileAsBase64(file);
        const token = await getToken();
        if (!token) {
          throw new Error("Your session expired. Please sign in again.");
        }
        const { secure_url } = await webApi.uploadImage(
          { base64, mimeType: file.type || "image/jpeg" },
          token,
        );
        await save({ photoURL: secure_url });
        setFailedAvatarUri(null);
        setToast({ message: "Profile picture updated", tone: "success" });
      } catch (err) {
        console.error("[Profile] avatar upload failed:", err);
        setToast({
          message:
            err instanceof Error
              ? err.message
              : "We couldn't upload that image. Try again.",
          tone: "error",
        });
      } finally {
        setUploading(false);
      }
    },
    [profile, getToken, save],
  );

  const handleShare = useCallback(async () => {
    const displayName = profile?.displayName || "My Yuinx profile";
    const lines = [
      `${displayName} on Yuinx`,
      profile?.headline,
      profile?.location ? `Location: ${profile.location}` : null,
      profile?.skills?.length
        ? `Skills: ${profile.skills.slice(0, 6).join(", ")}`
        : null,
      "Learning something new with Yuinx.",
    ].filter((line): line is string => Boolean(line));
    const message = lines.join("\n");

    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: displayName, text: message });
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(message);
        setToast({ message: "Profile summary copied", tone: "success" });
        return;
      }
      setToast({
        message: "Sharing is not available in this browser.",
        tone: "error",
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      console.warn("[Profile] share failed:", err);
      setToast({ message: "Couldn't share your profile.", tone: "error" });
    }
  }, [profile]);

  const handleSignOut = useCallback(async () => {
    if (
      typeof window !== "undefined" &&
      !window.confirm("Are you sure you want to sign out?")
    ) {
      return;
    }
    try {
      await signOut({ redirectUrl: "/" });
    } catch (err) {
      console.error("[Profile] sign out failed:", err);
      setToast({
        message:
          err instanceof Error
            ? err.message
            : "Could not sign out. Please try again.",
        tone: "error",
      });
    }
  }, [signOut]);

  const handleSave = useCallback(
    async (updates: Record<string, unknown>) => {
      await save(updates);
      setToast({ message: "Profile updated", tone: "success" });
    },
    [save],
  );

  if (!profile) {
    return (
      <div style={{ ...page, padding: 24, paddingBottom: tabBarInset + 24 }}>
        <div
          style={{
            padding: 40,
            borderRadius: 20,
            border: `1px solid ${theme.borderLight}`,
            background: theme.surface,
            textAlign: "center",
            color: theme.textMuted,
            fontSize: 13,
          }}
        >
          {loading ? "Loading your profile…" : "Profile unavailable."}
        </div>
      </div>
    );
  }

  const hero = (
    <ProfileHeroCard
      profile={profile}
      avatarUri={avatarUri}
      avatarError={avatarError}
      uploading={uploading}
      variant={isTablet ? "row" : "stacked"}
      onPickImage={handlePickImage}
      onEdit={openEditor}
      onSettings={openEditor}
      onShare={handleShare}
      onAvatarError={() => setFailedAvatarUri(avatarUri)}
    />
  );

  const renderPanel = () => {
    if (startEditing || activeTab === 0) {
      return (
        <ProfileInfoSection
          profile={profile}
          startEditing={startEditing}
          onDoneEditing={() => setStartEditing(false)}
          onSave={handleSave}
          wide={isDesktop}
        />
      );
    }
    if (activeTab === 1) {
      return (
        <ProfileSkillsPanel profile={profile} wide={isDesktop} onEdit={openEditor} />
      );
    }
    return (
      <ProfileProgressPanel
        profile={profile}
        trophies={trophies.length}
        streak={currentStreak}
        wide={isDesktop}
      />
    );
  };

  return (
    <div
      style={{
        width: "100%",
        minHeight: "100vh",
        background: "#F4F6F6",
        color: "#102024",
      }}
    >
      <div
        style={{
          ...page,
          padding: isDesktop ? "24px 24px" : "16px 14px",
          paddingBottom: tabBarInset + 24,
        }}
      >
        <style>{`@keyframes yuinx-spin{to{transform:rotate(360deg)}}@keyframes yuinx-fade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}`}</style>

        <FolderCard
          notchWidth={210}
          notchHeight={54}
          surfaceColor="#DDE1DF"
          style={{ padding: isDesktop ? 26 : 16 }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              marginBottom: 18,
              paddingRight: 210,
            }}
          >
            <CampHeaderIcon3D name="completion" size={30} />
            <div>
              <h2
                style={{
                  margin: 0,
                  fontSize: 20,
                  fontWeight: 700,
                  color: "#102024",
                  letterSpacing: "-0.02em",
                }}
              >
                Profile
              </h2>
              <p
                style={{
                  margin: "2px 0 0",
                  fontSize: 12.5,
                  color: "#52666A",
                }}
              >
                Your learning identity, skills &amp; achievements
              </p>
            </div>
          </div>

      {toast ? (
        <div
          role="status"
          style={{
            position: "fixed",
            top: 16,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 80,
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 16px",
            borderRadius: 999,
            border: `1px solid ${withAlpha(
              toast.tone === "success" ? theme.success : theme.danger,
              0.4,
            )}`,
            background: theme.surface,
            color:
              toast.tone === "success" ? theme.success : theme.danger,
            fontSize: 13,
            fontWeight: 700,
            boxShadow: "0 14px 28px rgba(0,0,0,0.24)",
          }}
        >
          {toast.message}
        </div>
      ) : null}

      <div
        style={{
          ...layout,
          flexDirection: isDesktop ? "row" : "column",
        }}
      >
        {isDesktop ? (
          <div style={rail}>
            {hero}
            <ProfileCompletionCard profile={profile} onEdit={openEditor} />
            <ProfileSignOutCard onSignOut={handleSignOut} />
          </div>
        ) : null}

        <div style={main}>
          {!isDesktop ? hero : null}

          {!startEditing ? (
            <ProfileStatCard profile={profile} wide={isDesktop} />
          ) : null}

          {!isDesktop && !startEditing ? (
            <ProfileCompletionCard profile={profile} onEdit={openEditor} />
          ) : null}

          {startEditing ? (
            <div style={editHeader}>
              <h1
                style={{
                  margin: 0,
                  fontSize: 20,
                  fontWeight: 800,
                  letterSpacing: -0.2,
                  color: theme.text,
                }}
              >
                Edit profile
              </h1>
              <p style={{ margin: 0, fontSize: 12, color: theme.textMuted }}>
                Keep your details fresh — it helps us personalise your path.
              </p>
            </div>
          ) : (
            <ProfileTabs
              tabs={tabs}
              activeIndex={activeTab}
              onChange={setActiveTab}
            />
          )}

          <div
            key={startEditing ? "edit" : `tab-${activeTab}`}
            style={{
              width: "100%",
              animation: "yuinx-fade 220ms ease",
            }}
          >
            {renderPanel()}
          </div>

          {!isDesktop ? <ProfileSignOutCard onSignOut={handleSignOut} /> : null}
        </div>
      </div>
        </FolderCard>
      </div>
    </div>
  );
}
