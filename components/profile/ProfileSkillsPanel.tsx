import type { CSSProperties, ReactNode } from "react";
import NavIcon, { type NavIconName } from "../app/NavIcon";
import { useThemeColors } from "../../hooks/useTheme";
import { withAlpha } from "../../lib/color";
import type { ApiUserProfile } from "../../lib/api";
import type {
  Certification,
  Education,
  WorkExperience,
} from "../../types/user";
import { formatProfileDate, getSkillLevel } from "./profileUtils";

interface ProfileSkillsPanelProps {
  profile: ApiUserProfile;
  wide?: boolean;
  onEdit: () => void;
}

const card: CSSProperties = {
  borderRadius: 22,
  borderWidth: 1,
  borderStyle: "solid",
  padding: 18,
  boxShadow: "0 10px 18px rgba(0, 0, 0, 0.08)",
};

function SectionCard({
  title,
  icon,
  count,
  tone,
  children,
}: {
  title: string;
  icon: NavIconName;
  count?: number;
  tone?: string;
  children: ReactNode;
}) {
  const theme = useThemeColors();
  const color = tone ?? theme.primary;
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
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 9,
            minWidth: 0,
          }}
        >
          <span
            style={{
              width: 30,
              height: 30,
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: withAlpha(color, 0.14),
              flexShrink: 0,
            }}
          >
            <NavIcon name={icon} size={16} color={color} />
          </span>
          <span
            style={{
              fontSize: 15,
              fontWeight: 800,
              color: theme.text,
            }}
          >
            {title}
          </span>
        </div>
        {typeof count === "number" ? (
          <span
            style={{
              minWidth: 22,
              height: 22,
              borderRadius: 11,
              padding: "0 7px",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              background: withAlpha(color, 0.12),
              color,
              fontSize: 11,
              fontWeight: 800,
            }}
          >
            {count}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
}

function SkillChip({ name, color }: { name: string; color: string }) {
  const theme = useThemeColors();
  const level = getSkillLevel(name);
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        borderRadius: 12,
        border: `1px solid ${theme.borderLight}`,
        background: theme.surfaceAlt,
        padding: "8px 11px",
      }}
    >
      <span
        style={{
          fontSize: 12,
          fontWeight: 600,
          color: theme.text,
          maxWidth: 150,
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {name}
      </span>
      <span style={{ display: "flex", alignItems: "center", gap: 2 }}>
        {[1, 2, 3, 4, 5].map((index) => (
          <span
            key={index}
            style={{
              borderRadius: 4,
              background: index <= level ? color : withAlpha(color, 0.18),
              width: index <= level ? 7 : 5,
              height: index <= level ? 7 : 5,
            }}
          />
        ))}
      </span>
    </span>
  );
}

function TimelineItem({
  title,
  subtitle,
  period,
  description,
  color,
  icon,
  last,
}: {
  title: string;
  subtitle: string;
  period: string;
  description?: string;
  color: string;
  icon: NavIconName;
  last?: boolean;
}) {
  const theme = useThemeColors();
  return (
    <div style={{ display: "flex", gap: 10 }}>
      <div
        style={{
          width: 10,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        <span
          style={{
            width: 9,
            height: 9,
            borderRadius: 5,
            marginTop: 5,
            background: color,
          }}
        />
        {!last ? (
          <span
            style={{
              width: 2,
              flex: 1,
              marginTop: 4,
              minHeight: 18,
              borderRadius: 1,
              background: withAlpha(color, 0.22),
            }}
          />
        ) : null}
      </div>
      <div style={{ flex: 1, paddingBottom: 16, minWidth: 0 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            marginBottom: 2,
          }}
        >
          <NavIcon name={icon} size={14} color={color} />
          <span
            style={{
              fontSize: 14,
              fontWeight: 700,
              color: theme.text,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {title}
          </span>
        </div>
        <div
          style={{
            fontSize: 12,
            fontWeight: 500,
            color: theme.textSecondary,
            marginBottom: 2,
          }}
        >
          {subtitle}
        </div>
        <div
          style={{ fontSize: 11, fontWeight: 500, color: theme.textMuted }}
        >
          {period}
        </div>
        {description ? (
          <div
            style={{
              fontSize: 12,
              lineHeight: 1.4,
              color: theme.textSecondary,
              marginTop: 4,
            }}
          >
            {description}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function ProfileSkillsPanel({
  profile,
  wide = false,
  onEdit,
}: ProfileSkillsPanelProps) {
  const theme = useThemeColors();
  const skills = profile.skills ?? [];
  const tradeSkills = profile.tradeSkills ?? [];
  const experience = profile.workExperience ?? [];
  const education = profile.education ?? [];
  const certifications = profile.certifications ?? [];
  const isEmpty =
    skills.length === 0 &&
    tradeSkills.length === 0 &&
    experience.length === 0 &&
    education.length === 0 &&
    certifications.length === 0;

  if (isEmpty) {
    return (
      <div
        style={{
          borderRadius: 24,
          border: `1px solid ${theme.borderLight}`,
          background: theme.surface,
          padding: 28,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          boxShadow: "0 12px 20px rgba(0, 0, 0, 0.1)",
        }}
      >
        <span
          style={{
            width: 62,
            height: 62,
            borderRadius: 20,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: withAlpha(theme.primary, 0.14),
            marginBottom: 14,
          }}
        >
          <NavIcon name="briefcase" size={28} color={theme.primary} />
        </span>
        <div
          style={{
            fontSize: 17,
            fontWeight: 800,
            color: theme.text,
            marginBottom: 6,
          }}
        >
          Show what you know
        </div>
        <p
          style={{
            margin: "0 0 18px",
            fontSize: 13,
            lineHeight: 1.45,
            color: theme.textMuted,
            textAlign: "center",
            maxWidth: 340,
          }}
        >
          Add skills, work experience, education and certifications to build a
          profile that stands out.
        </p>
        <button
          type="button"
          onClick={onEdit}
          aria-label="Add skills and experience"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            borderRadius: 999,
            border: "none",
            padding: "11px 20px",
            background: theme.primary,
            color: "#FFFFFF",
            fontSize: 13,
            fontWeight: 800,
            cursor: "pointer",
          }}
        >
          <NavIcon name="plus" size={16} color="#FFFFFF" />
          Add details
        </button>
      </div>
    );
  }

  const skillsSection =
    skills.length > 0 ? (
      <SectionCard title="Skills" icon="bolt" count={skills.length}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {skills.map((skill) => (
            <SkillChip key={skill} name={skill} color={theme.primary} />
          ))}
        </div>
      </SectionCard>
    ) : null;

  const tradeSection =
    tradeSkills.length > 0 ? (
      <SectionCard
        title="Trade skills"
        icon="tools"
        count={tradeSkills.length}
        tone={theme.accent}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {tradeSkills.map((skill) => (
            <SkillChip key={skill} name={skill} color={theme.accent} />
          ))}
        </div>
        {profile.yearsOfTradeExperience ? (
          <div
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: theme.textMuted,
              marginTop: 12,
            }}
          >
            {profile.yearsOfTradeExperience}{" "}
            {profile.yearsOfTradeExperience === 1 ? "year" : "years"} of
            hands-on experience
          </div>
        ) : null}
      </SectionCard>
    ) : null;

  const experienceSection =
    experience.length > 0 ? (
      <SectionCard
        title="Experience"
        icon="briefcase"
        count={experience.length}
      >
        {experience.map((exp: WorkExperience, index) => (
          <TimelineItem
            key={exp.id}
            title={exp.company}
            subtitle={exp.title}
            period={`${formatProfileDate(exp.startDate)} — ${
              exp.isCurrent ? "Present" : formatProfileDate(exp.endDate)
            }`}
            description={exp.description}
            color={theme.primary}
            icon="briefcase"
            last={index === experience.length - 1}
          />
        ))}
      </SectionCard>
    ) : null;

  const educationSection =
    education.length > 0 ? (
      <SectionCard
        title="Education"
        icon="school"
        count={education.length}
        tone={theme.accent}
      >
        {education.map((edu: Education, index) => (
          <TimelineItem
            key={edu.id}
            title={edu.institution}
            subtitle={`${edu.degree}${
              edu.fieldOfStudy ? ` · ${edu.fieldOfStudy}` : ""
            }`}
            period={`${formatProfileDate(edu.startDate)} — ${
              edu.isCurrent ? "Present" : formatProfileDate(edu.endDate)
            }`}
            description={edu.description}
            color={theme.accent}
            icon="school"
            last={index === education.length - 1}
          />
        ))}
      </SectionCard>
    ) : null;

  const certificationsSection =
    certifications.length > 0 ? (
      <SectionCard
        title="Certifications"
        icon="certificate"
        count={certifications.length}
        tone={theme.warning}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {certifications.map((cert: Certification) => (
            <div
              key={cert.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                borderRadius: 12,
                border: `1px solid ${theme.borderLight}`,
                background: theme.surfaceAlt,
                padding: 10,
              }}
            >
              <span
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 10,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: withAlpha(theme.warning, 0.14),
                  flexShrink: 0,
                }}
              >
                <NavIcon name="certificate" size={16} color={theme.warning} />
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: theme.text,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {cert.name}
                </div>
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 500,
                    color: theme.textMuted,
                    marginTop: 1,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {cert.issuer}
                  {cert.issueDate
                    ? ` · ${formatProfileDate(cert.issueDate)}`
                    : ""}
                </div>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    ) : null;

  if (!wide) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {skillsSection}
        {tradeSection}
        {experienceSection}
        {educationSection}
        {certificationsSection}
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 14,
      }}
    >
      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {skillsSection}
        {experienceSection}
        {certificationsSection}
      </div>
      <div
        style={{
          flex: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        {tradeSection}
        {educationSection}
      </div>
    </div>
  );
}
