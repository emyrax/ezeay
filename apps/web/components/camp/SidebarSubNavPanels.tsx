"use client";

import NavIcon from "../app/NavIcon";
import {
  ExploreAction3DIcon,
  ExploreDrawer3DIcon,
  Promo3DGiftBoxIllustration,
  type ExploreDrawer3DVariant,
} from "../explore/Explore3DSvgKit";
import type { ExploreDrawerSection } from "../explore/ExploreDesktopDualNav";
import type { QuestSubSection } from "../quest/DesktopDualNav";
import { Nav3DIcon, Premium3DCapsule } from "../quest/ThreeDSvgAssets";
import { CampHeaderIcon3D } from "./CampIcons3D";
import { useSidebarSubNav } from "./SidebarSubNavContext";

const QUEST_SUB_SECTIONS: QuestSubSection[] = [
  "My Overview",
  "Mock Interview",
  "AI Chat",
  "Achievements",
  "Notifications",
  "Challenges",
  "Favorites",
];

const EXPLORE_DRAWER_ITEMS: {
  id: ExploreDrawerSection;
  icon: ExploreDrawer3DVariant;
}[] = [
  { id: "Discover Peers", icon: "discover-peers" },
  { id: "Explore Feeds", icon: "explore-feeds" },
  { id: "Resources", icon: "resources" },
  { id: "Saved posts", icon: "saved-posts" },
  { id: "Study Groups", icon: "study-groups" },
  { id: "Shared Documents", icon: "shared-documents" },
];

function DrawerCollapseHeader({
  title,
  light = false,
}: {
  title: string;
  light?: boolean;
}) {
  const subNav = useSidebarSubNav();
  return (
    <button
      type="button"
      onClick={() => subNav?.setSubNavOpen(false)}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        border: "none",
        background: "transparent",
        color: light ? "#102024" : "#FFFFFF",
        fontSize: 16,
        fontWeight: 700,
        padding: "4px 2px",
        cursor: "pointer",
        marginBottom: 14,
      }}
    >
      <NavIcon
        name="chevron-left"
        size={16}
        color={light ? "#09363D" : "#99F6E4"}
      />
      <span>{title}</span>
    </button>
  );
}

export function QuestSubNavPanel({
  activeSection,
  onSelectSection,
  onOpenUpgrade,
}: {
  activeSection: QuestSubSection;
  onSelectSection: (section: QuestSubSection) => void;
  onOpenUpgrade: () => void;
}) {
  return (
    <div
      style={{
        minWidth: 192,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div>
        <DrawerCollapseHeader title="Quest" />

        <button
          type="button"
          onClick={() => onSelectSection("My Overview")}
          style={{
            width: "100%",
            border: "none",
            borderRadius: 9999,
            background: "#1B5E63",
            padding: "8px 14px",
            color: "#FFFFFF",
            fontSize: 13,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            cursor: "pointer",
            marginBottom: 14,
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.2)",
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
            <Nav3DIcon variant="quest-target" active size={16} />
            <span>Overview</span>
          </span>
          <NavIcon name="chevron-down" size={14} color="#FFFFFF" />
        </button>

        <nav
          aria-label="Quest sub navigation"
          style={{
            position: "relative",
            display: "flex",
            flexDirection: "column",
            gap: 4,
            paddingLeft: 12,
          }}
        >
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              left: 3,
              top: 8,
              bottom: 8,
              width: 1.5,
              background: "rgba(255, 255, 255, 0.14)",
            }}
          />

          {QUEST_SUB_SECTIONS.map((section) => {
            const active = activeSection === section;
            return (
              <button
                key={section}
                type="button"
                onClick={() => onSelectSection(section)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  border: "none",
                  borderRadius: 8,
                  padding: "8px 12px",
                  background: active ? "#244C52" : "transparent",
                  color: active ? "#FFFFFF" : "rgba(255, 255, 255, 0.78)",
                  fontSize: 13,
                  fontWeight: active ? 600 : 400,
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {section}
              </button>
            );
          })}
        </nav>
      </div>

      <div
        style={{
          marginTop: 16,
          borderRadius: 16,
          padding: 14,
          background: "linear-gradient(180deg, #19545A 0%, #10393E 100%)",
          border: "1px solid rgba(255, 255, 255, 0.12)",
          color: "#FFFFFF",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          boxShadow: "0 12px 26px rgba(4, 24, 28, 0.28)",
        }}
      >
        <div style={{ marginBottom: 8 }}>
          <Premium3DCapsule size={42} />
        </div>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: "#FFFFFF" }}>
          Get Premium Now!
        </div>
        <p
          style={{
            margin: "4px 0 12px",
            fontSize: 10.5,
            lineHeight: 1.45,
            color: "rgba(255, 255, 255, 0.75)",
          }}
        >
          Reach our special feature by subscribe our plan.
        </p>
        <button
          type="button"
          onClick={onOpenUpgrade}
          style={{
            width: "100%",
            border: "none",
            borderRadius: 10,
            padding: "9px 12px",
            background: "#1CA39E",
            color: "#FFFFFF",
            fontSize: 12.5,
            fontWeight: 700,
            cursor: "pointer",
            boxShadow:
              "0 8px 18px rgba(28, 163, 158, 0.35), inset 0 1px 0 rgba(255,255,255,0.35)",
          }}
        >
          Upgrade now
        </button>
      </div>
    </div>
  );
}

export function ExploreSubNavPanel({
  activeSection,
  onSelectSection,
  onOpenPromo,
}: {
  activeSection: ExploreDrawerSection;
  onSelectSection: (section: ExploreDrawerSection) => void;
  onOpenPromo: () => void;
}) {
  return (
    <div
      style={{
        minWidth: 192,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div>
        <DrawerCollapseHeader title="Explore" light />

        <nav
          aria-label="Explore sections"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 4,
          }}
        >
          {EXPLORE_DRAWER_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                style={{
                  width: "100%",
                  border: "none",
                  borderRadius: 12,
                  padding: "10px 12px",
                  background: active ? "#DCE4E2" : "transparent",
                  color: active ? "#102024" : "#5C6F73",
                  fontSize: 13.5,
                  fontWeight: active ? 600 : 500,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  cursor: "pointer",
                  textAlign: "left",
                  whiteSpace: "nowrap",
                }}
              >
                <ExploreDrawer3DIcon
                  variant={item.icon}
                  active={active}
                  size={18}
                />
                <span>{item.id}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div
        style={{
          marginTop: 16,
          position: "relative",
          overflow: "hidden",
          borderRadius: 18,
          padding: 16,
          background:
            "linear-gradient(135deg, #0B3C42 0%, #135D63 55%, #23888D 100%)",
          color: "#FFFFFF",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          boxShadow: "0 14px 28px rgba(8, 42, 48, 0.22)",
        }}
      >
        <div style={{ fontSize: 14.5, fontWeight: 700, color: "#FFFFFF" }}>
          Promotional
        </div>
        <p
          style={{
            margin: 0,
            fontSize: 11.5,
            lineHeight: 1.45,
            color: "rgba(255, 255, 255, 0.84)",
          }}
        >
          Discover your peer study haven and share knowledge faster.
        </p>

        <div
          style={{
            display: "flex",
            justifyContent: "center",
            margin: "4px 0",
          }}
        >
          <Promo3DGiftBoxIllustration width={116} height={78} />
        </div>

        <button
          type="button"
          onClick={onOpenPromo}
          style={{
            width: "100%",
            border: "none",
            borderRadius: 10,
            padding: "9px 12px",
            background: "#FFFFFF",
            color: "#102024",
            fontSize: 12,
            fontWeight: 700,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            cursor: "pointer",
          }}
        >
          <span>Start now</span>
          <ExploreAction3DIcon kind="arrow-up-right" size={13} />
        </button>
      </div>
    </div>
  );
}

export function CoursesSubNavPanel({
  activeFilter,
  onSelectFilter,
  onOpenQuests,
  onOpenCoach,
}: {
  activeFilter: string;
  onSelectFilter: (filter: string) => void;
  onOpenQuests: () => void;
  onOpenCoach: () => void;
}) {
  const filters: { id: string; label: string }[] = [
    { id: "all", label: "All Courses" },
    { id: "enrolled", label: "Enrolled" },
    { id: "favourites", label: "Favorites" },
  ];

  return (
    <div style={{ minWidth: 192 }}>
      <DrawerCollapseHeader title="Challenges" />

      <div
        style={{
          fontSize: 10.5,
          fontWeight: 700,
          letterSpacing: "0.08em",
          color: "rgba(255,255,255,0.5)",
          marginBottom: 8,
          textTransform: "uppercase",
        }}
      >
        Library Filters
      </div>

      <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {filters.map((item) => {
          const active = activeFilter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectFilter(item.id)}
              style={{
                width: "100%",
                textAlign: "left",
                border: "none",
                borderRadius: 10,
                padding: "9px 12px",
                background: active ? "#1B5E63" : "transparent",
                color: active ? "#FFFFFF" : "rgba(255, 255, 255, 0.78)",
                fontSize: 13,
                fontWeight: active ? 600 : 400,
                cursor: "pointer",
              }}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      <div
        style={{
          height: 1,
          background: "rgba(255,255,255,0.1)",
          margin: "14px 0",
        }}
      />

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <button
          type="button"
          onClick={onOpenQuests}
          style={{
            width: "100%",
            textAlign: "left",
            border: "none",
            borderRadius: 10,
            padding: "9px 12px",
            background: "rgba(255,255,255,0.08)",
            color: "#FFFFFF",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Back to Quests Hub
        </button>
        <button
          type="button"
          onClick={onOpenCoach}
          style={{
            width: "100%",
            textAlign: "left",
            border: "none",
            borderRadius: 10,
            padding: "9px 12px",
            background: "transparent",
            color: "#99F6E4",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Ask AI Coach
        </button>
      </div>
    </div>
  );
}

export function CampSubNavPanel({
  onOpenSearch,
  onOpenCheckIn,
  onNavigate,
}: {
  onOpenSearch: () => void;
  onOpenCheckIn: () => void;
  onNavigate: (href: string) => void;
}) {
  return (
    <div style={{ minWidth: 192 }}>
      <DrawerCollapseHeader title="Camp" />

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <button
          type="button"
          onClick={onOpenCheckIn}
          style={{
            width: "100%",
            border: "none",
            borderRadius: 12,
            padding: "10px 12px",
            background: "#1B5E63",
            color: "#FFFFFF",
            fontSize: 13,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: 9,
            cursor: "pointer",
            textAlign: "left",
          }}
        >
          <CampHeaderIcon3D name="schedule" size={17} />
          <span>Daily Check-in</span>
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          style={{
            width: "100%",
            border: "1px solid rgba(255,255,255,0.14)",
            borderRadius: 12,
            padding: "9px 12px",
            background: "rgba(255,255,255,0.06)",
            color: "#E8F4F2",
            fontSize: 13,
            fontWeight: 500,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            cursor: "pointer",
          }}
        >
          <span>Quick Search</span>
          <span
            style={{
              fontSize: 10,
              fontWeight: 700,
              padding: "2px 6px",
              borderRadius: 6,
              background: "rgba(255,255,255,0.14)",
            }}
          >
            ⌘K
          </span>
        </button>
      </div>

      <div
        style={{
          height: 1,
          background: "rgba(255,255,255,0.1)",
          margin: "14px 0",
        }}
      />

      <div
        style={{
          fontSize: 10.5,
          fontWeight: 700,
          letterSpacing: "0.08em",
          color: "rgba(255,255,255,0.5)",
          marginBottom: 8,
          textTransform: "uppercase",
        }}
      >
        Workspaces
      </div>

      <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {[
          { label: "AI Quests", href: "/app/quests" },
          { label: "Course Library", href: "/app/quests/courses" },
          { label: "Explore Peers", href: "/app/explore" },
          { label: "AI Coach", href: "/app/coach" },
          { label: "AI Tutor", href: "/app/tutor" },
          { label: "Profile & Trophies", href: "/app/profile" },
        ].map((item) => (
          <button
            key={item.href}
            type="button"
            onClick={() => onNavigate(item.href)}
            style={{
              width: "100%",
              textAlign: "left",
              border: "none",
              borderRadius: 10,
              padding: "8px 12px",
              background: "transparent",
              color: "rgba(255,255,255,0.82)",
              fontSize: 13,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  );
}

export function ProfileSubNavPanel({
  activeTab,
  editing,
  onSelectTab,
  onEditProfile,
}: {
  activeTab: number;
  editing: boolean;
  onSelectTab: (index: number) => void;
  onEditProfile: () => void;
}) {
  const items = [
    { index: 0, label: "Overview & Info" },
    { index: 1, label: "Skills & Goals" },
    { index: 2, label: "Certificates & XP" },
  ];

  return (
    <div style={{ minWidth: 192 }}>
      <DrawerCollapseHeader title="Certificates" />

      <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {items.map((item) => {
          const active = !editing && activeTab === item.index;
          return (
            <button
              key={item.index}
              type="button"
              onClick={() => onSelectTab(item.index)}
              style={{
                width: "100%",
                textAlign: "left",
                border: "none",
                borderRadius: 10,
                padding: "9px 12px",
                background: active ? "#1B5E63" : "transparent",
                color: active ? "#FFFFFF" : "rgba(255, 255, 255, 0.78)",
                fontSize: 13,
                fontWeight: active ? 600 : 400,
                cursor: "pointer",
              }}
            >
              {item.label}
            </button>
          );
        })}

        <button
          type="button"
          onClick={onEditProfile}
          style={{
            width: "100%",
            textAlign: "left",
            border: "none",
            borderRadius: 10,
            padding: "9px 12px",
            background: editing ? "#1B5E63" : "rgba(255,255,255,0.06)",
            color: "#99F6E4",
            fontSize: 13,
            fontWeight: 600,
            cursor: "pointer",
            marginTop: 6,
          }}
        >
          Edit Profile
        </button>
      </nav>
    </div>
  );
}
