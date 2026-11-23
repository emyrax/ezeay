"use client";

import { useState } from "react";
import NavIcon from "../../../components/app/NavIcon";
import ExploreTabs, {
  type ExploreTab,
} from "../../../components/explore/ExploreTabs";
import ThreadsPane from "../../../components/explore/ThreadsPane";
import ResourcesPane from "../../../components/explore/ResourcesPane";
import CoursesPane from "../../../components/explore/CoursesPane";
import ReelsPane from "../../../components/explore/ReelsPane";
import ResourceComposer from "../../../components/explore/ResourceComposer";
import { useThemeColors } from "../../../hooks/useTheme";
import { useResponsive } from "../../../hooks/useResponsive";
import { useTabBarInset } from "../../../hooks/useTabBarInset";

export default function ExplorePage() {
  const theme = useThemeColors();
  const { width } = useResponsive();
  const tabBarInset = useTabBarInset(98);

  const [activeTab, setActiveTab] = useState<ExploreTab>("threads");
  const [refreshKey, setRefreshKey] = useState(0);
  const [composerOpen, setComposerOpen] = useState(false);

  const isDesktop = width >= 1024;

  return (
    <div
      style={{
        width: "100%",
        maxWidth: 1120,
        margin: "0 auto",
        padding: isDesktop ? "24px" : "16px",
        paddingBottom: tabBarInset + 24,
      }}
    >
      <style>{`@keyframes yuinx-fade{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}`}</style>

      <header
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          marginBottom: 4,
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1
            style={{
              margin: 0,
              color: theme.text,
              fontSize: isDesktop ? 30 : 24,
              fontWeight: 800,
              letterSpacing: -0.4,
            }}
          >
            Explore
          </h1>
          <p
            style={{
              margin: "4px 0 0",
              color: theme.textSecondary,
              fontSize: 13,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            Uinx, resources, and reels from the camp
          </p>
        </div>

        <button
          type="button"
          onClick={() => setComposerOpen(true)}
          aria-label="Share a resource"
          style={{
            width: 44,
            height: 44,
            borderRadius: 22,
            border: "none",
            background: theme.primary,
            color: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            flexShrink: 0,
            boxShadow: "0 10px 24px rgba(0,0,0,0.22)",
          }}
        >
          <NavIcon name="plus" size={20} color="#FFFFFF" />
        </button>
      </header>

      <div style={{ width: "100%", maxWidth: 860, margin: "0 auto" }}>
        <ExploreTabs active={activeTab} onChange={setActiveTab} />

        <div
          key={activeTab}
          style={{ animation: "yuinx-fade 220ms ease" }}
        >
          {activeTab === "threads" ? <ThreadsPane /> : null}
          {activeTab === "resources" ? (
            <ResourcesPane refreshKey={refreshKey} />
          ) : null}
          {activeTab === "reels" ? (
            <ReelsPane refreshKey={refreshKey} />
          ) : null}
          {activeTab === "other" ? (
            <CoursesPane refreshKey={refreshKey} />
          ) : null}
        </div>
      </div>

      <ResourceComposer
        open={composerOpen}
        onClose={() => setComposerOpen(false)}
        onCreated={() => setRefreshKey((value) => value + 1)}
      />
    </div>
  );
}
