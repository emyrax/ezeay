"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useClerk } from "@clerk/nextjs";
import { formatRelativeTime } from "../../lib/threads/format";
import {
  detectDocKind,
  type CoachWorkspaceMode,
} from "../../lib/coach/workspaceMetrics";
import type { AgentMemoryRecord } from "../../types/agent";
import type { ExploreResourcePost } from "../../types/community";
import {
  CoachAction3DIcon,
  CoachDoc3DIcon,
  CoachNav3DIcon,
  CoachProjectLogo,
  type CoachNav3DVariant,
} from "./Coach3DVisuals";

export type CoachDocTab = "pinned" | "shared";

const MORE_TOOLS: { id: string; label: string; mode?: CoachWorkspaceMode; prompt?: string }[] = [
  {
    id: "compare",
    label: "Code Compare",
    mode: "compare",
    prompt: "Compare two approaches side by side and explain the tradeoffs cleanly: ",
  },
  {
    id: "quiz",
    label: "Quiz Me",
    prompt: "Quiz me with 5 progressive questions to test my mastery of ",
  },
  {
    id: "flashcards",
    label: "Flashcards",
    prompt: "Create high-yield active recall flashcards for ",
  },
  {
    id: "plan",
    label: "Study Plan",
    prompt: "Build a focused 7-day study schedule to master ",
  },
];

interface CoachNavigationShellProps {
  activeMode: CoachWorkspaceMode;
  onSelectMode: (mode: CoachWorkspaceMode) => void;
  onApplyToolPrompt: (prompt: string, mode?: CoachWorkspaceMode) => void;
  pinnedDocs: AgentMemoryRecord[];
  sharedDocs: ExploreResourcePost[];
  docsLoading: boolean;
  uploadingDoc: boolean;
  onUploadDoc: (file: File) => void;
  onSelectPinnedDoc: (doc: AgentMemoryRecord) => void;
  onSelectSharedDoc: (doc: ExploreResourcePost) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function CoachNavigationShell({
  activeMode,
  onSelectMode,
  onApplyToolPrompt,
  pinnedDocs,
  sharedDocs,
  docsLoading,
  uploadingDoc,
  onUploadDoc,
  onSelectPinnedDoc,
  onSelectSharedDoc,
  mobileOpen,
  onCloseMobile,
}: CoachNavigationShellProps) {
  const router = useRouter();
  const { signOut } = useClerk();
  const drawerSearchRef = useRef<HTMLInputElement>(null);
  const uploadInputRef = useRef<HTMLInputElement>(null);

  const [isExpanded, setIsExpanded] = useState(false);
  const [drawerQuery, setDrawerQuery] = useState("");
  const [docTab, setDocTab] = useState<CoachDocTab>("pinned");
  const [moreOpen, setMoreOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsExpanded(true);
        window.setTimeout(() => drawerSearchRef.current?.focus(), 60);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredPinned = useMemo(() => {
    const q = drawerQuery.trim().toLowerCase();
    return pinnedDocs.filter(
      (doc) =>
        !q ||
        (doc.fileName ?? "").toLowerCase().includes(q) ||
        doc.content.toLowerCase().includes(q),
    );
  }, [pinnedDocs, drawerQuery]);

  const filteredShared = useMemo(() => {
    const q = drawerQuery.trim().toLowerCase();
    return sharedDocs.filter(
      (doc) =>
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.fileName.toLowerCase().includes(q) ||
        doc.summary.toLowerCase().includes(q),
    );
  }, [sharedDocs, drawerQuery]);

  const handleLogout = async () => {
    if (
      typeof window !== "undefined" &&
      !window.confirm("Are you sure you want to sign out?")
    ) {
      return;
    }
    await signOut({ redirectUrl: "/login" });
  };

  const railItems: {
    id: string;
    label: string;
    variant: CoachNav3DVariant;
    active?: boolean;
    onClick: () => void;
  }[] = [
    {
      id: "dashboard",
      label: "Camp Dashboard",
      variant: "dashboard",
      onClick: () => router.push("/app"),
    },
    {
      id: "coach",
      label: "AI Coach",
      variant: "chat",
      active: true,
      onClick: () => setIsExpanded((prev) => !prev),
    },
    {
      id: "courses",
      label: "All Courses",
      variant: "book",
      onClick: () => router.push("/app/quests/courses"),
    },
    {
      id: "quests",
      label: "Quests",
      variant: "target",
      onClick: () => router.push("/app/quests"),
    },
    {
      id: "research",
      label: "Deep Research Mode",
      variant: "research",
      onClick: () => {
        onSelectMode(activeMode === "research" ? "default" : "research");
      },
    },
    {
      id: "image",
      label: "Create Image Mode",
      variant: "image",
      onClick: () => {
        onSelectMode(activeMode === "image" ? "default" : "image");
      },
    },
    {
      id: "peers",
      label: "Explore Peers",
      variant: "users",
      onClick: () => router.push("/app/explore"),
    },
  ];

  const renderDrawerBody = (forMobile: boolean) => (
    <div
      style={{
        minWidth: 212,
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        color: "#E8F4F2",
      }}
    >
      <input
        ref={uploadInputRef}
        type="file"
        accept="image/*,.pdf,.txt,.md,.doc,.docx,.xls,.xlsx,.csv"
        style={{ display: "none" }}
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onUploadDoc(file);
          event.target.value = "";
        }}
      />

      {/* Drawer header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <button
          type="button"
          onClick={() => {
            if (forMobile) onCloseMobile();
            else setIsExpanded(false);
          }}
          style={{
            border: "none",
            background: "transparent",
            padding: 0,
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            color: "#D9ECEA",
            fontSize: 13.5,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          <CoachNav3DIcon variant="chevrons-left" size={16} />
          <span>Dashboard</span>
        </button>

        <button
          type="button"
          aria-label="Go to Camp"
          onClick={() => router.push("/app")}
          style={{
            width: 26,
            height: 26,
            borderRadius: 8,
            border: "none",
            background: "rgba(255,255,255,0.06)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
          }}
        >
          <CoachAction3DIcon kind="dots" size={14} />
        </button>
      </div>

      {/* Active AI Chat selector */}
      <button
        type="button"
        onClick={() => onSelectMode("default")}
        style={{
          width: "100%",
          height: 38,
          borderRadius: 11,
          border: "1px solid rgba(75, 225, 200, 0.35)",
          background: "linear-gradient(90deg, #169C8E 0%, #1CA39E 100%)",
          color: "#FFFFFF",
          padding: "0 12px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontSize: 13,
          fontWeight: 600,
          cursor: "pointer",
          boxShadow: "0 8px 18px rgba(10, 88, 84, 0.35)",
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
          <CoachNav3DIcon variant="chat" active size={16} />
          <span>AI Chat</span>
        </span>
        <CoachNav3DIcon variant="chevron-down" active size={14} />
      </button>

      {/* Search box with Cmd+K */}
      <div
        style={{
          height: 34,
          borderRadius: 10,
          border: "1px solid rgba(255,255,255,0.1)",
          background: "rgba(255,255,255,0.05)",
          padding: "0 8px 0 10px",
          display: "flex",
          alignItems: "center",
          gap: 7,
        }}
      >
        <CoachNav3DIcon variant="search" size={14} />
        <input
          ref={drawerSearchRef}
          value={drawerQuery}
          onChange={(e) => setDrawerQuery(e.target.value)}
          placeholder="Search"
          aria-label="Search coach modes and documents"
          style={{
            flex: 1,
            minWidth: 0,
            border: "none",
            outline: "none",
            background: "transparent",
            color: "#E8F4F2",
            fontSize: 12.5,
          }}
        />
        <span
          style={{
            padding: "2px 6px",
            borderRadius: 6,
            background: "rgba(255,255,255,0.12)",
            color: "#D3E7E4",
            fontSize: 10,
            fontWeight: 700,
          }}
        >
          ⌘ K
        </span>
      </div>

      {/* Mode selectors */}
      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        <button
          type="button"
          onClick={() =>
            onSelectMode(activeMode === "think" ? "default" : "think")
          }
          style={{
            width: "100%",
            height: 36,
            borderRadius: 10,
            border:
              activeMode === "think"
                ? "1px solid rgba(173, 247, 234, 0.7)"
                : "1px solid transparent",
            background:
              activeMode === "think"
                ? "linear-gradient(90deg, #1CA39E 0%, #7DE3D4 65%, #DDF9F4 100%)"
                : "transparent",
            color: activeMode === "think" ? "#07262A" : "#C6DCD9",
            padding: "0 10px",
            display: "flex",
            alignItems: "center",
            gap: 9,
            fontSize: 12.5,
            fontWeight: activeMode === "think" ? 700 : 500,
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          <CoachNav3DIcon
            variant="think"
            active={activeMode === "think"}
            size={16}
          />
          <span>Think Longer</span>
        </button>

        <button
          type="button"
          onClick={() =>
            onSelectMode(activeMode === "research" ? "default" : "research")
          }
          style={{
            width: "100%",
            height: 34,
            borderRadius: 10,
            border:
              activeMode === "research"
                ? "1px solid rgba(75,225,200,0.45)"
                : "1px solid transparent",
            background:
              activeMode === "research"
                ? "rgba(28, 163, 158, 0.22)"
                : "transparent",
            color: activeMode === "research" ? "#FFFFFF" : "#C6DCD9",
            padding: "0 10px",
            display: "flex",
            alignItems: "center",
            gap: 9,
            fontSize: 12.5,
            fontWeight: 500,
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          <CoachNav3DIcon
            variant="research"
            active={activeMode === "research"}
            size={16}
          />
          <span>Deep Research</span>
        </button>

        <button
          type="button"
          onClick={() =>
            onSelectMode(activeMode === "image" ? "default" : "image")
          }
          style={{
            width: "100%",
            height: 34,
            borderRadius: 10,
            border:
              activeMode === "image"
                ? "1px solid rgba(75,225,200,0.45)"
                : "1px solid transparent",
            background:
              activeMode === "image"
                ? "rgba(28, 163, 158, 0.22)"
                : "transparent",
            color: activeMode === "image" ? "#FFFFFF" : "#C6DCD9",
            padding: "0 10px",
            display: "flex",
            alignItems: "center",
            gap: 9,
            fontSize: 12.5,
            fontWeight: 500,
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          <CoachNav3DIcon
            variant="image"
            active={activeMode === "image"}
            size={16}
          />
          <span>Create Image</span>
        </button>

        <button
          type="button"
          onClick={() => setMoreOpen((prev) => !prev)}
          style={{
            width: "100%",
            height: 34,
            borderRadius: 10,
            border: "1px solid transparent",
            background: moreOpen ? "rgba(255,255,255,0.06)" : "transparent",
            color: "#C6DCD9",
            padding: "0 10px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 12.5,
            fontWeight: 500,
            cursor: "pointer",
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 9 }}>
            <CoachNav3DIcon variant="more" size={16} />
            <span>More</span>
          </span>
          <span
            style={{
              padding: "1px 7px",
              borderRadius: 9999,
              background: "rgba(255,255,255,0.12)",
              color: "#E8F4F2",
              fontSize: 10.5,
              fontWeight: 700,
            }}
          >
            04
          </span>
        </button>

        {moreOpen ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 6,
              padding: 6,
              borderRadius: 10,
              background: "rgba(255,255,255,0.05)",
            }}
          >
            {MORE_TOOLS.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  onApplyToolPrompt(tool.prompt ?? "", tool.mode);
                  if (forMobile) onCloseMobile();
                }}
                style={{
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: 8,
                  padding: "6px 8px",
                  background: "rgba(8, 42, 48, 0.7)",
                  color: "#E8F4F2",
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                {tool.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Pinned / Shared Documents Section */}
      <div
        style={{
          marginTop: 4,
          flex: 1,
          minHeight: 0,
          display: "flex",
          flexDirection: "column",
          borderTop: "1px solid rgba(255,255,255,0.1)",
          paddingTop: 10,
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 4,
            background: "rgba(255,255,255,0.05)",
            padding: 3,
            borderRadius: 10,
          }}
        >
          {(["pinned", "shared"] as const).map((tab) => {
            const active = docTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setDocTab(tab)}
                style={{
                  border: "none",
                  borderRadius: 8,
                  padding: "6px 8px",
                  background: active ? "rgba(255,255,255,0.12)" : "transparent",
                  color: active ? "#FFFFFF" : "#9BB8B4",
                  fontSize: 11.5,
                  fontWeight: active ? 600 : 500,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 5,
                  cursor: "pointer",
                }}
              >
                <CoachNav3DIcon
                  variant={tab === "pinned" ? "pin" : "share"}
                  active={active}
                  size={13}
                />
                <span>{tab === "pinned" ? "Pinned" : "Shared"}</span>
              </button>
            );
          })}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 12,
            marginBottom: 8,
            padding: "0 2px",
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 5,
              fontSize: 12,
              fontWeight: 600,
              color: "#D7ECE9",
            }}
          >
            <span>Documents</span>
            <CoachNav3DIcon variant="chevron-down" size={12} />
          </span>

          <button
            type="button"
            disabled={uploadingDoc}
            onClick={() => uploadInputRef.current?.click()}
            aria-label="Pin or upload document"
            title={uploadingDoc ? "Uploading..." : "Upload study document"}
            style={{
              border: "none",
              background: "transparent",
              padding: 0,
              cursor: uploadingDoc ? "wait" : "pointer",
              opacity: uploadingDoc ? 0.6 : 1,
              display: "flex",
            }}
          >
            <CoachNav3DIcon variant="plus" size={18} />
          </button>
        </div>

        <div
          className="sidebar-scroll"
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 6,
            paddingRight: 2,
          }}
        >
          {docsLoading ? (
            <div style={{ fontSize: 11.5, color: "#8BA9A5", padding: "10px 4px" }}>
              Loading documents...
            </div>
          ) : docTab === "pinned" ? (
            filteredPinned.length === 0 ? (
              <div
                style={{
                  borderRadius: 10,
                  border: "1px dashed rgba(255,255,255,0.16)",
                  padding: "12px 10px",
                  fontSize: 11.5,
                  color: "#9BB8B4",
                  lineHeight: 1.45,
                }}
              >
                No pinned study files yet. Upload a PDF, note, or spreadsheet to reference in Coach.
              </div>
            ) : (
              filteredPinned.map((doc) => {
                const name = doc.fileName || doc.content.slice(0, 26) || "Study Note";
                const kind = detectDocKind(doc.fileName, doc.mimeType);
                return (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => {
                      onSelectPinnedDoc(doc);
                      if (forMobile) onCloseMobile();
                    }}
                    style={{
                      width: "100%",
                      border: "1px solid rgba(255,255,255,0.08)",
                      borderRadius: 11,
                      padding: "7px 8px",
                      background: "rgba(255,255,255,0.04)",
                      display: "flex",
                      alignItems: "center",
                      gap: 9,
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <CoachDoc3DIcon kind={kind} size={28} />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          fontSize: 12,
                          fontWeight: 600,
                          color: "#ECF6F5",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {name}
                      </div>
                      <div style={{ fontSize: 10, color: "#8AA8A4", marginTop: 1 }}>
                        Edited {formatRelativeTime(doc.updatedAt || doc.createdAt)}
                      </div>
                    </div>
                  </button>
                );
              })
            )
          ) : filteredShared.length === 0 ? (
            <div
              style={{
                borderRadius: 10,
                border: "1px dashed rgba(255,255,255,0.16)",
                padding: "12px 10px",
                fontSize: 11.5,
                color: "#9BB8B4",
                lineHeight: 1.45,
              }}
            >
              No shared peer resources loaded yet.
            </div>
          ) : (
            filteredShared.map((post) => {
              const kind = detectDocKind(post.fileName, post.mimeType);
              return (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => {
                    onSelectSharedDoc(post);
                    if (forMobile) onCloseMobile();
                  }}
                  style={{
                    width: "100%",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 11,
                    padding: "7px 8px",
                    background: "rgba(255,255,255,0.04)",
                    display: "flex",
                    alignItems: "center",
                    gap: 9,
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  <CoachDoc3DIcon kind={kind} size={28} />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#ECF6F5",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {post.title || post.fileName}
                    </div>
                    <div style={{ fontSize: 10, color: "#8AA8A4", marginTop: 1 }}>
                      Shared {formatRelativeTime(post.createdAt)}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Dual-Rail Navigation Shell (>= 1024px) */}
      <div
        className="coach-desktop-only"
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          flexShrink: 0,
          alignItems: "stretch",
          zIndex: 30,
        }}
      >
        <aside
          aria-label="Coach primary navigation rail"
          style={{
            width: 66,
            background: "#082A30",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "18px 0",
            flexShrink: 0,
            zIndex: 20,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 12,
              width: "100%",
            }}
          >
            <button
              type="button"
              onClick={() => router.push("/app")}
              aria-label="Return to Camp Home"
              className="quest-rail-btn"
              style={{
                border: "none",
                background: "transparent",
                padding: 0,
                cursor: "pointer",
                display: "flex",
              }}
            >
              <CoachProjectLogo size={32} />
              <span className="quest-rail-tooltip" aria-hidden="true">
                Yuinx Home
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              aria-label={isExpanded ? "Collapse Coach drawer" : "Expand Coach drawer"}
              aria-expanded={isExpanded}
              className="quest-rail-btn"
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                border: isExpanded
                  ? "1.5px solid #4BE1C8"
                  : "1px solid rgba(255,255,255,0.14)",
                background: isExpanded
                  ? "rgba(75, 225, 200, 0.18)"
                  : "rgba(255,255,255,0.06)",
                boxShadow: isExpanded
                  ? "0 0 18px rgba(75, 225, 200, 0.34)"
                  : "none",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                padding: 0,
              }}
            >
              <CoachNav3DIcon variant="grid-toggle" size={32} />
              <span className="quest-rail-tooltip" aria-hidden="true">
                {isExpanded ? "Collapse tools" : "Expand tools"}
              </span>
            </button>

            <div
              style={{
                width: 28,
                height: 1,
                background: "rgba(255,255,255,0.12)",
                margin: "2px 0",
              }}
            />

            <nav
              aria-label="Coach workspace shortcuts"
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 8,
                width: "100%",
              }}
            >
              {railItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={item.onClick}
                  aria-label={item.label}
                  aria-current={item.active ? "page" : undefined}
                  className="quest-rail-btn"
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: item.active ? 22 : 13,
                    border: item.active
                      ? "1.5px solid rgba(75,225,200,0.48)"
                      : "1px solid transparent",
                    background: item.active ? "#165056" : "transparent",
                    boxShadow: item.active
                      ? "0 0 0 4px rgba(75,225,200,0.12), inset 0 1px 0 rgba(255,255,255,0.2)"
                      : "none",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    padding: 0,
                  }}
                >
                  <CoachNav3DIcon
                    variant={item.variant}
                    active={Boolean(item.active)}
                    size={21}
                  />
                  <span className="quest-rail-tooltip" aria-hidden="true">
                    {item.label}
                  </span>
                </button>
              ))}
            </nav>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
              borderTop: "1px solid rgba(255,255,255,0.1)",
              paddingTop: 10,
              width: "100%",
            }}
          >
            <button
              type="button"
              onClick={() => router.push("/app/tutor/settings")}
              aria-label="Settings"
              className="quest-rail-btn"
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                border: "none",
                background: "transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <CoachNav3DIcon variant="settings" size={20} />
              <span className="quest-rail-tooltip" aria-hidden="true">
                Settings
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleLogout()}
              aria-label="Sign out"
              className="quest-rail-btn"
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                border: "none",
                background: "transparent",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <CoachNav3DIcon variant="logout" size={20} />
              <span className="quest-rail-tooltip" aria-hidden="true">
                Sign out
              </span>
            </button>
          </div>
        </aside>

        {/* Collapsible Secondary Drawer — Collapsed by default (width: 0px) */}
        <aside
          aria-label="Coach tools and documents drawer"
          aria-hidden={!isExpanded}
          style={{
            width: isExpanded ? 240 : 0,
            opacity: isExpanded ? 1 : 0,
            padding: isExpanded ? "16px 14px" : 0,
            background: "linear-gradient(180deg, #072B31 0%, #051E23 100%)",
            borderRight: isExpanded ? "1px solid rgba(75,225,200,0.16)" : "none",
            overflow: "hidden",
            pointerEvents: isExpanded ? "auto" : "none",
            transition:
              "width 300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease, padding 300ms cubic-bezier(0.22, 1, 0.36, 1)",
            flexShrink: 0,
          }}
        >
          {renderDrawerBody(false)}
        </aside>
      </div>

      {/* Mobile / Tablet Slide-over Drawer (< 1024px) */}
      {mobileOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Coach tools drawer"
          onClick={onCloseMobile}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 85,
            display: "flex",
            background: "rgba(6, 28, 32, 0.48)",
            backdropFilter: "blur(3px)",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(84vw, 276px)",
              height: "100%",
              padding: "18px 16px",
              background: "linear-gradient(180deg, #072B31 0%, #051E23 100%)",
              boxShadow: "20px 0 60px rgba(4, 20, 24, 0.45)",
            }}
          >
            {renderDrawerBody(true)}
          </div>
        </div>
      ) : null}
    </>
  );
}
