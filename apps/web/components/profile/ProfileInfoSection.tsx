"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import NavIcon, { type NavIconName } from "../app/NavIcon";
import { useThemeColors } from "../../hooks/useTheme";
import { withAlpha } from "../../lib/color";
import type { ApiUserProfile } from "../../lib/api";
import type {
  Availability,
  Certification,
  CollarType,
  Education,
  WorkExperience,
} from "../../types/user";
import {
  expandBoundsForSearch,
  reverseGeocode,
  searchPlaces,
  searchUniversities,
  type Bounds,
  type PlaceSuggestion,
  type UniversitySuggestion,
} from "../../lib/geocode";
import { AFRICAN_COUNTRIES, findAfricanCountry } from "../../data/countries";
import {
  DEGREE_OPTIONS,
  SCHOOL_TYPES,
  getGradeOptions,
  getSchoolTypeLabel,
  requiresDegree,
  supportsGrade,
} from "../../data/onboarding";
import {
  AVAILABILITY_LABELS,
  AVAILABILITY_CONFIG,
  formatProfileDate,
} from "./profileUtils";

const COLLAR_OPTIONS: { value: CollarType; label: string }[] = [
  { value: "white", label: "White Collar" },
  { value: "yellow", label: "Yellow Collar" },
  { value: "both", label: "Both" },
];

const AVAILABILITY_OPTIONS: { value: Availability; label: string }[] = [
  { value: "open_to_work", label: "Open to Work" },
  { value: "open_to_learn", label: "Open to Learn" },
  { value: "open_to_mentor", label: "Open to Mentor" },
  { value: "not_looking", label: "Not Looking" },
];

const EDUCATION_LEVELS = [
  "High School",
  "Diploma",
  "Associate",
  "Bachelor",
  "Master",
  "Doctorate",
];

function generateId(): string {
  return `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function parseDate(value?: string | null): Date | undefined {
  if (!value) return undefined;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const parsed = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function openExternal(raw?: string | null) {
  const url = raw?.trim();
  if (!url) return;
  const href = /^https?:\/\//i.test(url) ? url : `https://${url}`;
  window.open(href, "_blank", "noopener,noreferrer");
}

const fieldStyle: CSSProperties = {
  borderRadius: 12,
  padding: "12px 14px",
  fontSize: 14,
  borderWidth: 1,
  borderStyle: "solid",
  width: "100%",
  marginBottom: 10,
  outline: "none",
  fontFamily: "inherit",
  boxSizing: "border-box",
};

const labelStyle: CSSProperties = {
  fontSize: 12,
  fontWeight: 700,
  marginBottom: 8,
  textTransform: "uppercase",
  letterSpacing: 0.4,
};

interface ProfileInfoSectionProps {
  profile: ApiUserProfile;
  startEditing: boolean;
  onDoneEditing: () => void;
  onSave: (updates: Record<string, unknown>) => Promise<void>;
  wide?: boolean;
}

export default function ProfileInfoSection({
  profile,
  startEditing,
  onDoneEditing,
  onSave,
  wide = false,
}: ProfileInfoSectionProps) {
  const theme = useThemeColors();
  const [editMode, setEditMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const firstInputRef = useRef<HTMLInputElement>(null);
  const placeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const uniTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [displayName, setDisplayName] = useState(profile.displayName ?? "");
  const [headline, setHeadline] = useState(profile.headline ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [location, setLocation] = useState(profile.location ?? "");
  const [locationLat, setLocationLat] = useState<number | undefined>(
    profile.locationLat,
  );
  const [locationLng, setLocationLng] = useState<number | undefined>(
    profile.locationLng,
  );
  const [locationBounds, setLocationBounds] = useState<Bounds | undefined>();
  const [locationSearching, setLocationSearching] = useState(false);
  const [placeSuggestions, setPlaceSuggestions] = useState<PlaceSuggestion[]>(
    [],
  );
  const [university, setUniversity] = useState(profile.university ?? "");
  const [universitySuggestions, setUniversitySuggestions] = useState<
    UniversitySuggestion[]
  >([]);
  const [universitySearching, setUniversitySearching] = useState(false);
  const [universitySearched, setUniversitySearched] = useState(false);
  const [geolocating, setGeolocating] = useState(false);
  const [geolocateError, setGeolocateError] = useState<string | null>(null);
  const [website, setWebsite] = useState(profile.website ?? "");
  const [linkedInUrl, setLinkedInUrl] = useState(profile.linkedInUrl ?? "");
  const [birthday, setBirthday] = useState(profile.birthday ?? "");
  const [educationLevel, setEducationLevel] = useState(
    profile.educationLevel ?? "",
  );
  const [country, setCountry] = useState(profile.country ?? "");
  const [region, setRegion] = useState(profile.region ?? "");
  const [schoolType, setSchoolType] = useState(profile.schoolType ?? "");
  const [school, setSchool] = useState(profile.school ?? "");
  const [grade, setGrade] = useState(profile.grade ?? "");
  const [degree, setDegree] = useState(profile.degree ?? "");
  const [majorCourse, setMajorCourse] = useState(profile.majorCourse ?? "");
  const [subjects, setSubjects] = useState<string[]>(profile.subjects ?? []);
  const [subjectInput, setSubjectInput] = useState("");
  const [professionalInfoEnabled, setProfessionalInfoEnabled] = useState(
    profile.professionalInfoEnabled ?? true,
  );
  const [department, setDepartment] = useState(profile.department ?? "");
  const [collarType, setCollarType] = useState<CollarType | null>(
    profile.collarType ?? null,
  );
  const [availability, setAvailability] = useState<Availability | null>(
    profile.availability ?? null,
  );
  const [industry, setIndustry] = useState(profile.industry ?? "");
  const [jobTitle, setJobTitle] = useState(profile.jobTitle ?? "");
  const [company, setCompany] = useState(profile.company ?? "");
  const [education, setEducation] = useState<Education[]>(
    profile.education ?? [],
  );
  const [workExperience, setWorkExperience] = useState<WorkExperience[]>(
    profile.workExperience ?? [],
  );
  const [tradeSkills, setTradeSkills] = useState<string[]>(
    profile.tradeSkills ?? [],
  );
  const [certifications, setCertifications] = useState<Certification[]>(
    profile.certifications ?? [],
  );
  const [yearsOfTradeExperience, setYearsOfTradeExperience] = useState(
    profile.yearsOfTradeExperience?.toString() ?? "",
  );
  const [skills, setSkills] = useState<string[]>(profile.skills ?? []);
  const [languages, setLanguages] = useState<string[]>(profile.languages ?? []);
  const [interests, setInterests] = useState<string[]>(profile.interests ?? []);
  const [skillInput, setSkillInput] = useState("");
  const [languageInput, setLanguageInput] = useState("");
  const [interestInput, setInterestInput] = useState("");
  const [tradeSkillInput, setTradeSkillInput] = useState("");
  const [editingEducation, setEditingEducation] = useState<Education | null>(
    null,
  );
  const [editWork, setEditWork] = useState<WorkExperience | null>(null);
  const [editCert, setEditCert] = useState<Certification | null>(null);

  const selectedCountry = findAfricanCountry(country);
  const profileCountry = findAfricanCountry(profile.country ?? "");
  const gradeOptions = getGradeOptions(schoolType);

  useEffect(() => {
    if (startEditing) {
      setEditMode(true);
      setTimeout(() => firstInputRef.current?.focus(), 200);
    }
  }, [startEditing]);

  useEffect(
    () => () => {
      if (placeTimer.current) clearTimeout(placeTimer.current);
      if (uniTimer.current) clearTimeout(uniTimer.current);
    },
    [],
  );

  function addTag(
    value: string,
    items: string[],
    setItems: (next: string[]) => void,
    clear: () => void,
  ) {
    const trimmed = value.trim();
    if (trimmed && !items.includes(trimmed)) setItems([...items, trimmed]);
    clear();
  }

  function runPlaceSearch(query: string) {
    if (placeTimer.current) clearTimeout(placeTimer.current);
    setLocationSearching(true);
    placeTimer.current = setTimeout(async () => {
      try {
        const results = await searchPlaces(query, 6);
        setPlaceSuggestions(results);
        setGeolocateError(null);
      } catch {
        setPlaceSuggestions([]);
      } finally {
        setLocationSearching(false);
      }
    }, 400);
  }

  function onLocationChange(value: string) {
    setLocation(value);
    setLocationLat(undefined);
    setLocationLng(undefined);
    setLocationBounds(undefined);
    setUniversitySuggestions([]);
    setUniversitySearched(false);
    if (placeTimer.current) clearTimeout(placeTimer.current);
    const query = value.trim();
    if (!query) {
      setPlaceSuggestions([]);
      setLocationSearching(false);
      return;
    }
    runPlaceSearch(query);
  }

  function runUniversityQuery(query: string, bounds?: Bounds) {
    if (uniTimer.current) clearTimeout(uniTimer.current);
    setUniversitySearching(true);
    uniTimer.current = setTimeout(async () => {
      try {
        const results = await searchUniversities({
          query,
          bounds: bounds ?? locationBounds,
        });
        setUniversitySuggestions(results);
      } catch {
        setUniversitySuggestions([]);
      } finally {
        setUniversitySearching(false);
        setUniversitySearched(true);
      }
    }, 400);
  }

  function selectPlace(suggestion: PlaceSuggestion) {
    if (placeTimer.current) clearTimeout(placeTimer.current);
    setPlaceSuggestions([]);
    setLocationSearching(false);
    setLocation(suggestion.label);
    setLocationLat(suggestion.lat);
    setLocationLng(suggestion.lng);
    const bounds = expandBoundsForSearch(
      suggestion.bounds,
      suggestion.lat,
      suggestion.lng,
    );
    setLocationBounds(bounds);
    setGeolocateError(null);
    setUniversitySearched(false);
    runUniversityQuery(university.trim(), bounds);
  }

  function useMyLocation() {
    if (geolocating || typeof navigator === "undefined" || !navigator.geolocation) {
      setGeolocateError("Location is not available in this browser.");
      return;
    }
    setGeolocating(true);
    setGeolocateError(null);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const suggestion = await reverseGeocode(latitude, longitude);
          setLocation(suggestion.label);
          setLocationLat(latitude);
          setLocationLng(longitude);
          const bounds = expandBoundsForSearch(
            suggestion.bounds,
            latitude,
            longitude,
          );
          setLocationBounds(bounds);
          setUniversitySearched(false);
          runUniversityQuery(university.trim(), bounds);
        } catch {
          setGeolocateError("Couldn't resolve your location. Try again.");
        } finally {
          setGeolocating(false);
        }
      },
      () => {
        setGeolocateError(
          "Location permission is required to use your current location.",
        );
        setGeolocating(false);
      },
      { enableHighAccuracy: false, timeout: 10000 },
    );
  }

  async function handleSave() {
    setSaving(true);
    setError(null);
    try {
      const data: Record<string, unknown> = {
        displayName: displayName || null,
        headline: headline || null,
        bio: bio || null,
        location: location || null,
        locationLat: typeof locationLat === "number" ? locationLat : null,
        locationLng: typeof locationLng === "number" ? locationLng : null,
        university:
          schoolType === "university" && school ? school : university || null,
        website: website || null,
        linkedInUrl: linkedInUrl || null,
        birthday: birthday || null,
        educationLevel: educationLevel || null,
        country: country || null,
        region: region || null,
        schoolType: schoolType || null,
        school: school || null,
        grade: grade || null,
        degree: degree || null,
        majorCourse: majorCourse || null,
        subjects,
        professionalInfoEnabled,
        department: department || null,
        collarType: collarType || null,
        availability: availability || null,
        industry: industry || null,
        jobTitle: jobTitle || null,
        company: company || null,
        education: education.length > 0 ? education : null,
        workExperience: workExperience.length > 0 ? workExperience : null,
        tradeSkills: tradeSkills.length > 0 ? tradeSkills : null,
        certifications: certifications.length > 0 ? certifications : null,
        yearsOfTradeExperience: yearsOfTradeExperience
          ? Number(yearsOfTradeExperience)
          : null,
        skills: skills.length > 0 ? skills : null,
        languages: languages.length > 0 ? languages : null,
        interests: interests.length > 0 ? interests : null,
      };
      Object.keys(data).forEach((key) => {
        if (data[key] === null || data[key] === undefined) delete data[key];
      });
      await onSave(data);
      setEditMode(false);
      onDoneEditing();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setDisplayName(profile.displayName ?? "");
    setHeadline(profile.headline ?? "");
    setBio(profile.bio ?? "");
    setLocation(profile.location ?? "");
    setLocationLat(profile.locationLat);
    setLocationLng(profile.locationLng);
    setLocationBounds(undefined);
    setPlaceSuggestions([]);
    setUniversity(profile.university ?? "");
    setUniversitySuggestions([]);
    setWebsite(profile.website ?? "");
    setLinkedInUrl(profile.linkedInUrl ?? "");
    setBirthday(profile.birthday ?? "");
    setEducationLevel(profile.educationLevel ?? "");
    setCountry(profile.country ?? "");
    setRegion(profile.region ?? "");
    setSchoolType(profile.schoolType ?? "");
    setSchool(profile.school ?? "");
    setGrade(profile.grade ?? "");
    setDegree(profile.degree ?? "");
    setMajorCourse(profile.majorCourse ?? "");
    setSubjects(profile.subjects ?? []);
    setSubjectInput("");
    setProfessionalInfoEnabled(profile.professionalInfoEnabled ?? true);
    setDepartment(profile.department ?? "");
    setCollarType(profile.collarType ?? null);
    setAvailability(profile.availability ?? null);
    setIndustry(profile.industry ?? "");
    setJobTitle(profile.jobTitle ?? "");
    setCompany(profile.company ?? "");
    setEducation(profile.education ?? []);
    setWorkExperience(profile.workExperience ?? []);
    setTradeSkills(profile.tradeSkills ?? []);
    setCertifications(profile.certifications ?? []);
    setYearsOfTradeExperience(
      profile.yearsOfTradeExperience?.toString() ?? "",
    );
    setSkills(profile.skills ?? []);
    setLanguages(profile.languages ?? []);
    setInterests(profile.interests ?? []);
    setError(null);
    setEditMode(false);
    onDoneEditing();
  }

  const inputStyle: CSSProperties = {
    ...fieldStyle,
    color: theme.text,
    borderColor: theme.border,
    background: theme.surfaceAlt,
  };

  const optionChip = (
    label: string,
    active: boolean,
    onClick: () => void,
  ): ReactNode => (
    <button
      key={label}
      type="button"
      onClick={onClick}
      style={{
        borderRadius: 20,
        border: `1px solid ${active ? theme.primary : theme.border}`,
        background: active ? withAlpha(theme.primary, 0.13) : "transparent",
        color: active ? theme.primary : theme.textMuted,
        fontSize: 13,
        fontWeight: 600,
        padding: "8px 16px",
        cursor: "pointer",
      }}
    >
      {label}
    </button>
  );

  const sectionLabel = (text: string): ReactNode => (
    <div
      style={{
        fontSize: 15,
        fontWeight: 700,
        marginTop: 20,
        marginBottom: 8,
        color: theme.text,
      }}
    >
      {text}
    </div>
  );

  const subLabel = (text: string): ReactNode => (
    <div style={{ ...labelStyle, color: theme.textSecondary }}>{text}</div>
  );

  function renderTagInput(
    items: string[],
    value: string,
    setValue: (next: string) => void,
    onAdd: () => void,
    onRemove: (index: number) => void,
    placeholder: string,
  ): ReactNode {
    return (
      <div>
        <div style={{ display: "flex", gap: 8, marginBottom: 8 }}>
          <input
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                onAdd();
              }
            }}
            placeholder={placeholder}
            style={{
              flex: 1,
              borderRadius: 10,
              padding: "10px 12px",
              fontSize: 13,
              border: `1px solid ${theme.border}`,
              background: theme.surfaceAlt,
              color: theme.text,
              outline: "none",
              fontFamily: "inherit",
            }}
          />
          <button
            type="button"
            onClick={onAdd}
            aria-label={placeholder}
            style={{
              width: 40,
              height: 40,
              borderRadius: 10,
              border: "none",
              background: theme.primary,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <NavIcon name="plus" size={18} color="#FFFFFF" />
          </button>
        </div>
        {items.length > 0 ? (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 6,
              marginBottom: 10,
            }}
          >
            {items.map((item, index) => (
              <span
                key={`${item}-${index}`}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  borderRadius: 8,
                  padding: "5px 10px",
                  gap: 4,
                  background: withAlpha(theme.primary, 0.13),
                  color: theme.text,
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                {item}
                <button
                  type="button"
                  onClick={() => onRemove(index)}
                  aria-label={`Remove ${item}`}
                  style={{
                    border: "none",
                    background: "transparent",
                    padding: 0,
                    display: "flex",
                    cursor: "pointer",
                    color: theme.textMuted,
                  }}
                >
                  <NavIcon name="close" size={14} color={theme.textMuted} />
                </button>
              </span>
            ))}
          </div>
        ) : null}
      </div>
    );
  }

  function renderProfessionalFields(): ReactNode {
    const showWhite = collarType === "white" || collarType === "both";
    const showYellow = collarType === "yellow" || collarType === "both";
    return (
      <>
        {sectionLabel("Professional Info")}
        <input
          style={inputStyle}
          value={jobTitle}
          onChange={(event) => setJobTitle(event.target.value)}
          placeholder="Job Title"
        />
        <input
          style={inputStyle}
          value={company}
          onChange={(event) => setCompany(event.target.value)}
          placeholder="Company"
        />
        <input
          style={inputStyle}
          value={industry}
          onChange={(event) => setIndustry(event.target.value)}
          placeholder="Industry"
        />
        {showWhite ? (
          <>
            <div style={{ marginBottom: 14 }}>
              <div style={{ ...labelStyle, color: theme.textSecondary }}>
                Education
              </div>
              {education.map((edu, index) => (
                <div
                  key={edu.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    borderRadius: 10,
                    padding: 10,
                    marginBottom: 6,
                    background: theme.surfaceAlt,
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: theme.text,
                      }}
                    >
                      {edu.institution}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        marginTop: 2,
                        color: theme.textMuted,
                      }}
                    >
                      {edu.degree} in {edu.fieldOfStudy}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove education"
                    onClick={() =>
                      setEducation(education.filter((_, i) => i !== index))
                    }
                    style={{
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      display: "flex",
                    }}
                  >
                    <NavIcon name="trash" size={18} color={theme.danger} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setEditingEducation({
                    id: generateId(),
                    institution: "",
                    degree: "",
                    fieldOfStudy: "",
                    startDate: "",
                    isCurrent: false,
                  })
                }
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  borderRadius: 10,
                  border: `1px dashed ${theme.border}`,
                  padding: 10,
                  background: "transparent",
                  color: theme.primary,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  width: "100%",
                }}
              >
                <NavIcon name="plus" size={16} color={theme.primary} />
                Add Education
              </button>
            </div>
            <div style={{ marginBottom: 14 }}>
              <div style={{ ...labelStyle, color: theme.textSecondary }}>
                Work Experience
              </div>
              {workExperience.map((exp, index) => (
                <div
                  key={exp.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    borderRadius: 10,
                    padding: 10,
                    marginBottom: 6,
                    background: theme.surfaceAlt,
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: theme.text,
                      }}
                    >
                      {exp.title}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        marginTop: 2,
                        color: theme.textMuted,
                      }}
                    >
                      {exp.company}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove experience"
                    onClick={() =>
                      setWorkExperience(
                        workExperience.filter((_, i) => i !== index),
                      )
                    }
                    style={{
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      display: "flex",
                    }}
                  >
                    <NavIcon name="trash" size={18} color={theme.danger} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setEditWork({
                    id: generateId(),
                    company: "",
                    title: "",
                    employmentType: "full-time",
                    startDate: "",
                    isCurrent: false,
                  })
                }
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  borderRadius: 10,
                  border: `1px dashed ${theme.border}`,
                  padding: 10,
                  background: "transparent",
                  color: theme.primary,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  width: "100%",
                }}
              >
                <NavIcon name="plus" size={16} color={theme.primary} />
                Add Experience
              </button>
            </div>
          </>
        ) : null}
        {showYellow ? (
          <>
            {sectionLabel("Trade / Craft Info")}
            {renderTagInput(
              tradeSkills,
              tradeSkillInput,
              setTradeSkillInput,
              () =>
                addTag(
                  tradeSkillInput,
                  tradeSkills,
                  setTradeSkills,
                  () => setTradeSkillInput(""),
                ),
              (index) =>
                setTradeSkills(tradeSkills.filter((_, i) => i !== index)),
              "Add trade skill",
            )}
            <input
              style={inputStyle}
              value={yearsOfTradeExperience}
              onChange={(event) =>
                setYearsOfTradeExperience(event.target.value)
              }
              placeholder="Years of experience"
              inputMode="numeric"
            />
            <div style={{ marginBottom: 14 }}>
              <div style={{ ...labelStyle, color: theme.textSecondary }}>
                Certifications
              </div>
              {certifications.map((cert, index) => (
                <div
                  key={cert.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    borderRadius: 10,
                    padding: 10,
                    marginBottom: 6,
                    background: theme.surfaceAlt,
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        fontWeight: 600,
                        color: theme.text,
                      }}
                    >
                      {cert.name}
                    </div>
                    <div
                      style={{
                        fontSize: 11,
                        marginTop: 2,
                        color: theme.textMuted,
                      }}
                    >
                      {cert.issuer}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove certification"
                    onClick={() =>
                      setCertifications(
                        certifications.filter((_, i) => i !== index),
                      )
                    }
                    style={{
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      display: "flex",
                    }}
                  >
                    <NavIcon name="trash" size={18} color={theme.danger} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setEditCert({
                    id: generateId(),
                    name: "",
                    issuer: "",
                    issueDate: "",
                  })
                }
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  borderRadius: 10,
                  border: `1px dashed ${theme.border}`,
                  padding: 10,
                  background: "transparent",
                  color: theme.primary,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                  width: "100%",
                }}
              >
                <NavIcon name="plus" size={16} color={theme.primary} />
                Add Certification
              </button>
            </div>
          </>
        ) : null}
      </>
    );
  }

  if (editMode) {
    return (
      <div style={{ width: "100%", maxWidth: 780, margin: "0 auto" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: 10,
            marginBottom: 16,
          }}
        >
          <button
            type="button"
            onClick={handleCancel}
            aria-label="Cancel editing"
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              border: `1px solid ${theme.border}`,
              background: theme.surfaceAlt,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <NavIcon name="close" size={20} color={theme.textSecondary} />
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            style={{
              borderRadius: 12,
              padding: "12px 20px",
              minWidth: 120,
              border: "none",
              background: theme.primary,
              color: "#FFFFFF",
              fontSize: 15,
              fontWeight: 700,
              cursor: saving ? "progress" : "pointer",
              opacity: saving ? 0.7 : 1,
            }}
          >
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>

        {error ? (
          <div
            role="alert"
            style={{
              borderRadius: 12,
              border: `1px solid ${withAlpha(theme.danger, 0.4)}`,
              background: withAlpha(theme.danger, 0.12),
              color: theme.danger,
              fontSize: 13,
              padding: "10px 12px",
              marginBottom: 12,
            }}
          >
            {error}
          </div>
        ) : null}

        {sectionLabel("Basic Info")}
        <input
          ref={firstInputRef}
          style={inputStyle}
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          placeholder="Display Name"
        />
        <input
          style={inputStyle}
          value={headline}
          onChange={(event) => setHeadline(event.target.value)}
          placeholder="Professional Headline"
        />
        <textarea
          style={{ ...inputStyle, minHeight: 72, resize: "vertical" }}
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          placeholder="Bio"
          rows={3}
        />
        <input
          type="date"
          style={inputStyle}
          value={birthday ? birthday.slice(0, 10) : ""}
          onChange={(event) => setBirthday(event.target.value)}
          max={new Date().toISOString().slice(0, 10)}
        />
        {subLabel("Location")}
        <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
          <input
            style={{ ...inputStyle, marginBottom: 0, flex: 1 }}
            value={location}
            onChange={(event) => onLocationChange(event.target.value)}
            placeholder="Search your location"
          />
          <button
            type="button"
            onClick={useMyLocation}
            disabled={geolocating}
            aria-label="Use current location"
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              border: "none",
              background: theme.primary,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: geolocating ? "progress" : "pointer",
              flexShrink: 0,
            }}
          >
            <NavIcon name="pin" size={19} color="#FFFFFF" />
          </button>
        </div>
        {locationSearching ? (
          <div
            style={{
              fontSize: 12,
              marginBottom: 8,
              color: theme.textMuted,
            }}
          >
            Searching…
          </div>
        ) : null}
        {!locationSearching && geolocateError ? (
          <div
            style={{ fontSize: 12, marginBottom: 8, color: theme.danger }}
          >
            {geolocateError}
          </div>
        ) : null}
        {placeSuggestions.length > 0 ? (
          <div
            style={{
              borderRadius: 12,
              border: `1px solid ${theme.border}`,
              background: theme.surfaceAlt,
              overflow: "hidden",
              marginBottom: 10,
            }}
          >
            {placeSuggestions.map((suggestion, index) => (
              <button
                key={`${suggestion.label}-${index}`}
                type="button"
                onClick={() => selectPlace(suggestion)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 12px",
                  width: "100%",
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  textAlign: "left",
                  color: theme.text,
                  fontSize: 14,
                  fontFamily: "inherit",
                }}
              >
                <NavIcon name="pin" size={16} color={theme.primary} />
                {suggestion.label}
              </button>
            ))}
          </div>
        ) : null}

        {subLabel("Education Level")}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            marginBottom: 10,
          }}
        >
          {EDUCATION_LEVELS.map((level) =>
            optionChip(level, educationLevel === level, () =>
              setEducationLevel(educationLevel === level ? "" : level),
            ),
          )}
        </div>

        {subLabel("University")}
        <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
          <input
            style={{ ...inputStyle, marginBottom: 0, flex: 1 }}
            value={university}
            onChange={(event) => {
              const value = event.target.value;
              setUniversity(value);
              setUniversitySearching(true);
              runUniversityQuery(value.trim());
            }}
            placeholder="University"
          />
        </div>
        {!locationBounds ? (
          <div
            style={{ fontSize: 12, marginBottom: 8, color: theme.textMuted }}
          >
            Choose a location first to find universities near you.
          </div>
        ) : null}
        {universitySearching ? (
          <div
            style={{ fontSize: 12, marginBottom: 8, color: theme.textMuted }}
          >
            Searching universities…
          </div>
        ) : null}
        {!universitySearching && universitySearched && locationBounds &&
        universitySuggestions.length === 0 &&
        university.trim() === "" ? (
          <div
            style={{ fontSize: 12, marginBottom: 8, color: theme.textMuted }}
          >
            No universities found near this location. Type a name to use it
            anyway.
          </div>
        ) : null}
        {universitySuggestions.length > 0 ? (
          <div
            style={{
              borderRadius: 12,
              border: `1px solid ${theme.border}`,
              background: theme.surfaceAlt,
              overflow: "hidden",
              marginBottom: 10,
            }}
          >
            {universitySuggestions.map((suggestion, index) => (
              <button
                key={`${suggestion.name}-${index}`}
                type="button"
                onClick={() => {
                  setUniversity(suggestion.name);
                  setUniversitySuggestions([]);
                  setUniversitySearching(false);
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "10px 12px",
                  width: "100%",
                  border: "none",
                  background: "transparent",
                  cursor: "pointer",
                  textAlign: "left",
                  color: theme.text,
                  fontSize: 14,
                  fontFamily: "inherit",
                }}
              >
                <NavIcon name="school" size={16} color={theme.primary} />
                {suggestion.name}
                {suggestion.city ? ` — ${suggestion.city}` : ""}
                {suggestion.country ? `, ${suggestion.country}` : ""}
              </button>
            ))}
          </div>
        ) : null}

        <input
          style={inputStyle}
          value={department}
          onChange={(event) => setDepartment(event.target.value)}
          placeholder="Department"
        />
        <input
          style={inputStyle}
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
          placeholder="Website URL"
          inputMode="url"
        />
        <input
          style={inputStyle}
          value={linkedInUrl}
          onChange={(event) => setLinkedInUrl(event.target.value)}
          placeholder="LinkedIn URL"
          inputMode="url"
        />
        <input
          style={{ ...inputStyle, color: theme.textMuted }}
          value={profile.email ?? ""}
          readOnly
          placeholder="Email (from account)"
        />

        {sectionLabel("Learning Profile")}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            borderRadius: 12,
            border: `1px solid ${theme.border}`,
            background: theme.surfaceAlt,
            padding: "10px 12px",
            marginBottom: 10,
          }}
        >
          <span
            style={{
              width: 34,
              height: 34,
              borderRadius: 17,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: withAlpha(theme.primary, 0.13),
            }}
          >
            <NavIcon name="globe" size={18} color={theme.primary} />
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{ fontSize: 11, fontWeight: 600, color: theme.textMuted }}
            >
              Country
            </div>
            <select
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              style={{
                width: "100%",
                border: "none",
                background: "transparent",
                color: country ? theme.text : theme.textMuted,
                fontSize: 14,
                fontWeight: 600,
                outline: "none",
                fontFamily: "inherit",
                padding: 0,
              }}
            >
              <option value="">Choose your country</option>
              {AFRICAN_COUNTRIES.map((item) => (
                <option key={item.code} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
          {selectedCountry ? (
            <span style={{ fontSize: 20 }}>{selectedCountry.flag}</span>
          ) : null}
        </div>
        <input
          style={inputStyle}
          value={region}
          onChange={(event) => setRegion(event.target.value)}
          placeholder="Region or city"
        />
        {subLabel("Learning stage")}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            marginBottom: 10,
          }}
        >
          {SCHOOL_TYPES.map((option) =>
            optionChip(option.label, schoolType === option.value, () => {
              setSchoolType(schoolType === option.value ? "" : option.value);
              setGrade("");
              if (option.value !== "university") setDegree("");
            }),
          )}
        </div>
        <input
          style={inputStyle}
          value={school}
          onChange={(event) => setSchool(event.target.value)}
          placeholder="School, university, or training centre"
        />
        {supportsGrade(schoolType) && gradeOptions.length > 0 ? (
          <>
            {subLabel(
              schoolType === "self_taught"
                ? "Experience level"
                : "Year / level",
            )}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                marginBottom: 10,
              }}
            >
              {gradeOptions.map((option) =>
                optionChip(option, grade === option, () =>
                  setGrade(grade === option ? "" : option),
                ),
              )}
            </div>
          </>
        ) : null}
        {requiresDegree(schoolType) ? (
          <>
            {subLabel("Degree level")}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                marginBottom: 10,
              }}
            >
              {DEGREE_OPTIONS.map((option) =>
                optionChip(option, degree === option, () =>
                  setDegree(degree === option ? "" : option),
                ),
              )}
            </div>
            <input
              style={inputStyle}
              value={majorCourse}
              onChange={(event) => setMajorCourse(event.target.value)}
              placeholder="Field of study"
            />
          </>
        ) : null}
        {subLabel("Subjects")}
        {renderTagInput(
          subjects,
          subjectInput,
          setSubjectInput,
          () =>
            addTag(subjectInput, subjects, setSubjects, () =>
              setSubjectInput(""),
            ),
          (index) => setSubjects(subjects.filter((_, i) => i !== index)),
          "Add a subject",
        )}

        {sectionLabel("Professional Info")}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderRadius: 12,
            border: `1px solid ${theme.border}`,
            background: theme.surfaceAlt,
            padding: "10px 14px",
            marginBottom: 12,
          }}
        >
          <span
            style={{ fontSize: 14, fontWeight: 600, color: theme.text }}
          >
            Show Professional Info
          </span>
          <input
            type="checkbox"
            checked={professionalInfoEnabled}
            onChange={(event) =>
              setProfessionalInfoEnabled(event.target.checked)
            }
            style={{
              width: 18,
              height: 18,
              accentColor: theme.primary,
              cursor: "pointer",
            }}
          />
        </div>
        {professionalInfoEnabled ? (
          <>
            {subLabel("Collar Type")}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                marginBottom: 10,
              }}
            >
              {COLLAR_OPTIONS.map((option) =>
                optionChip(option.label, collarType === option.value, () =>
                  setCollarType(
                    collarType === option.value ? null : option.value,
                  ),
                ),
              )}
            </div>
            {renderProfessionalFields()}
          </>
        ) : null}

        {sectionLabel("Availability")}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            marginBottom: 10,
          }}
        >
          {AVAILABILITY_OPTIONS.map((option) =>
            optionChip(option.label, availability === option.value, () =>
              setAvailability(option.value),
            ),
          )}
        </div>

        {sectionLabel("Skills")}
        {renderTagInput(
          skills,
          skillInput,
          setSkillInput,
          () =>
            addTag(skillInput, skills, setSkills, () => setSkillInput("")),
          (index) => setSkills(skills.filter((_, i) => i !== index)),
          "Add a skill",
        )}

        {sectionLabel("Languages")}
        {renderTagInput(
          languages,
          languageInput,
          setLanguageInput,
          () =>
            addTag(languageInput, languages, setLanguages, () =>
              setLanguageInput(""),
            ),
          (index) => setLanguages(languages.filter((_, i) => i !== index)),
          "Add a language",
        )}

        {sectionLabel("Interests")}
        {renderTagInput(
          interests,
          interestInput,
          setInterestInput,
          () =>
            addTag(interestInput, interests, setInterests, () =>
              setInterestInput(""),
            ),
          (index) => setInterests(interests.filter((_, i) => i !== index)),
          "Add an interest",
        )}

        {editingEducation ? (
          <EducationModal
            education={editingEducation}
            onSave={(edu) => {
              const index = education.findIndex((item) => item.id === edu.id);
              if (index >= 0) {
                const next = [...education];
                next[index] = edu;
                setEducation(next);
              } else {
                setEducation([...education, edu]);
              }
              setEditingEducation(null);
            }}
            onClose={() => setEditingEducation(null)}
          />
        ) : null}

        {editWork ? (
          <WorkModal
            work={editWork}
            onSave={(work) => {
              const index = workExperience.findIndex(
                (item) => item.id === work.id,
              );
              if (index >= 0) {
                const next = [...workExperience];
                next[index] = work;
                setWorkExperience(next);
              } else {
                setWorkExperience([...workExperience, work]);
              }
              setEditWork(null);
            }}
            onClose={() => setEditWork(null)}
          />
        ) : null}

        {editCert ? (
          <CertModal
            certification={editCert}
            onSave={(cert) => {
              const index = certifications.findIndex(
                (item) => item.id === cert.id,
              );
              if (index >= 0) {
                const next = [...certifications];
                next[index] = cert;
                setCertifications(next);
              } else {
                setCertifications([...certifications, cert]);
              }
              setEditCert(null);
            }}
            onClose={() => setEditCert(null)}
          />
        ) : null}
      </div>
    );
  }

  const groupHeader = (title: string) => (
    <div
      style={{
        fontSize: 13,
        fontWeight: 600,
        letterSpacing: 0.8,
        textTransform: "uppercase",
        color: theme.textSecondary,
        marginBottom: 8,
      }}
    >
      {title}
    </div>
  );

  const groupCard = (children: ReactNode) => {
    const items = Array.isArray(children) ? children : [children];
    const visible = items.filter(Boolean);
    return (
      <div
        style={{
          borderRadius: 16,
          border: `1px solid ${theme.border}`,
          background: theme.surface,
          overflow: "hidden",
          marginBottom: 24,
        }}
      >
        {visible.map((child, index) => (
          <div key={index}>
            {child}
            {index < visible.length - 1 ? (
              <div
                style={{
                  height: 1,
                  marginLeft: 58,
                  background: theme.borderLight,
                }}
              />
            ) : null}
          </div>
        ))}
      </div>
    );
  };

  const viewRow = (
    icon: NavIconName,
    label: string,
    value?: string | number | null,
    tint?: string,
    onPress?: () => void,
  ) => {
    const color = tint ?? theme.primary;
    const filled = value !== null && value !== undefined && value !== "";
    const actionable = filled && !!onPress;
    return (
      <button
        type="button"
        onClick={actionable ? onPress : undefined}
        disabled={!actionable}
        style={{
          display: "flex",
          alignItems: "center",
          padding: "13px 16px",
          gap: 12,
          width: "100%",
          border: "none",
          background: "transparent",
          cursor: actionable ? "pointer" : "default",
          textAlign: "left",
          color: "inherit",
          font: "inherit",
        }}
      >
        <span
          style={{
            width: 30,
            height: 30,
            borderRadius: 8,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: color,
            flexShrink: 0,
          }}
        >
          <NavIcon name={icon} size={16} color="#FFFFFF" />
        </span>
        <span
          style={{
            flex: 1,
            fontSize: 16,
            fontWeight: 400,
            color: theme.text,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </span>
        <span
          style={{
            fontSize: 16,
            textAlign: "right",
            color: filled ? theme.textSecondary : theme.textMuted,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            maxWidth: "55%",
          }}
        >
          {filled ? value : "—"}
        </span>
        {actionable ? (
          <NavIcon name="chevron-right" size={20} color={theme.textMuted} />
        ) : null}
      </button>
    );
  };

  const basicGroup = (
    <>
      {groupHeader("Basic Info")}
      {groupCard([
        viewRow(
          "profile",
          "Name",
          profile.displayName || profile.email?.split("@")[0] || "Scholar",
        ),
        viewRow(
          "cake",
          "Birthday",
          profile.birthday
            ? new Date(profile.birthday).toLocaleDateString("en-US", {
                month: "short",
                year: "numeric",
              })
            : undefined,
          theme.accent,
        ),
        viewRow(
          "mail",
          "Email",
          profile.email,
          theme.info,
          profile.email
            ? () => {
                void navigator.clipboard
                  ?.writeText(profile.email ?? "")
                  .catch(() => undefined);
              }
            : undefined,
        ),
        viewRow("pin", "Location", profile.location, theme.accent),
        viewRow("layers", "Department", profile.department),
        viewRow(
          "link",
          "Website",
          profile.website,
          theme.accent,
          profile.website ? () => openExternal(profile.website) : undefined,
        ),
        viewRow(
          "link",
          "LinkedIn",
          profile.linkedInUrl ? "View Profile" : undefined,
          theme.info,
          profile.linkedInUrl
            ? () => openExternal(profile.linkedInUrl)
            : undefined,
        ),
        viewRow(
          "calendar",
          "Member Since",
          profile.createdAt
            ? new Date(profile.createdAt).toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })
            : "Unknown",
          theme.info,
        ),
      ])}
    </>
  );

  const learningGroup = (
    <>
      {groupHeader("Learning Profile")}
      {groupCard([
        viewRow(
          "globe",
          "Country",
          profileCountry ? profileCountry.name : profile.country,
        ),
        viewRow("pin", "Region", profile.region, theme.accent),
        viewRow(
          "school",
          "Learning Stage",
          profile.schoolType
            ? getSchoolTypeLabel(profile.schoolType)
            : undefined,
          theme.accent,
        ),
        viewRow(
          "school",
          "School",
          profile.school ?? profile.university,
          theme.accent,
        ),
        viewRow("layers", "Year / Level", profile.grade, theme.accent),
        viewRow(
          "certificate",
          "Degree",
          profile.degree ?? profile.educationLevel,
          theme.accent,
        ),
        viewRow("book", "Field of Study", profile.majorCourse),
        viewRow(
          "book",
          "Subjects",
          profile.subjects?.length ? profile.subjects.join(", ") : undefined,
          theme.accent,
        ),
      ])}
    </>
  );

  const professionalGroup =
    profile.professionalInfoEnabled !== false ? (
      <>
        {groupHeader("Professional Info")}
        {groupCard([
          viewRow("briefcase", "Industry", profile.industry, theme.accent),
          viewRow("briefcase", "Job Title", profile.jobTitle, theme.accent),
          viewRow("briefcase", "Company", profile.company, theme.accent),
          viewRow(
            "briefcase",
            "Collar Type",
            profile.collarType
              ? profile.collarType.replace("_", " ")
              : undefined,
            theme.accent,
          ),
        ])}
      </>
    ) : null;

  const availabilityGroup = (
    <>
      {groupHeader("Availability")}
      {groupCard([
        viewRow(
          "check-circle",
          "Status",
          profile.availability
            ? AVAILABILITY_LABELS[profile.availability] ||
              profile.availability
            : undefined,
          profile.availability
            ? AVAILABILITY_CONFIG[profile.availability].color
            : theme.success,
        ),
      ])}
    </>
  );

  if (wide) {
    return (
      <div style={{ display: "flex", alignItems: "flex-start", gap: 20 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          {basicGroup}
          {availabilityGroup}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          {learningGroup}
          {professionalGroup}
        </div>
      </div>
    );
  }

  return (
    <div>
      {basicGroup}
      {learningGroup}
      {professionalGroup}
      {availabilityGroup}
    </div>
  );
}

function ModalShell({
  title,
  children,
  onClose,
  onSave,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  onSave: () => void;
}) {
  const theme = useThemeColors();
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 60,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        background: "rgba(0,0,0,0.6)",
      }}
      onClick={onClose}
    >
      <div
        onClick={(event) => event.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 400,
          borderRadius: 20,
          padding: 20,
          background: theme.surface,
        }}
      >
        <div
          style={{
            fontSize: 17,
            fontWeight: 700,
            marginBottom: 16,
            color: theme.text,
          }}
        >
          {title}
        </div>
        {children}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 10,
            marginTop: 8,
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              borderRadius: 10,
              border: `1px solid ${theme.border}`,
              background: "transparent",
              padding: "10px 20px",
              color: theme.textSecondary,
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSave}
            style={{
              borderRadius: 10,
              border: "none",
              background: theme.primary,
              padding: "10px 20px",
              color: "#FFFFFF",
              fontSize: 13,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

function EducationModal({
  education,
  onSave,
  onClose,
}: {
  education: Education;
  onSave: (education: Education) => void;
  onClose: () => void;
}) {
  const theme = useThemeColors();
  const [institution, setInstitution] = useState(education.institution);
  const [degree, setDegree] = useState(education.degree);
  const [fieldOfStudy, setFieldOfStudy] = useState(education.fieldOfStudy);
  const [startDate, setStartDate] = useState(education.startDate);
  const [endDate, setEndDate] = useState(education.endDate ?? "");
  const [isCurrent, setIsCurrent] = useState(education.isCurrent);
  const inputStyle: CSSProperties = {
    ...fieldStyle,
    color: theme.text,
    borderColor: theme.border,
    background: theme.surfaceAlt,
  };
  return (
    <ModalShell
      title="Education"
      onClose={onClose}
      onSave={() =>
        onSave({
          ...education,
          institution,
          degree,
          fieldOfStudy,
          startDate,
          endDate: isCurrent ? undefined : endDate,
          isCurrent,
        })
      }
    >
      <input
        style={inputStyle}
        value={institution}
        onChange={(event) => setInstitution(event.target.value)}
        placeholder="Institution"
      />
      <input
        style={inputStyle}
        value={degree}
        onChange={(event) => setDegree(event.target.value)}
        placeholder="Degree"
      />
      <input
        style={inputStyle}
        value={fieldOfStudy}
        onChange={(event) => setFieldOfStudy(event.target.value)}
        placeholder="Field of Study"
      />
      <input
        style={inputStyle}
        value={startDate}
        onChange={(event) => setStartDate(event.target.value)}
        placeholder="Start Date (YYYY-MM)"
      />
      {!isCurrent ? (
        <input
          style={inputStyle}
          value={endDate}
          onChange={(event) => setEndDate(event.target.value)}
          placeholder="End Date (YYYY-MM)"
        />
      ) : null}
      <label
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 14,
          fontSize: 13,
          color: theme.text,
        }}
      >
        <input
          type="checkbox"
          checked={isCurrent}
          onChange={(event) => setIsCurrent(event.target.checked)}
          style={{ accentColor: theme.primary }}
        />
        Currently studying
      </label>
    </ModalShell>
  );
}

function WorkModal({
  work,
  onSave,
  onClose,
}: {
  work: WorkExperience;
  onSave: (work: WorkExperience) => void;
  onClose: () => void;
}) {
  const theme = useThemeColors();
  const [company, setCompany] = useState(work.company);
  const [title, setTitle] = useState(work.title);
  const [startDate, setStartDate] = useState(work.startDate);
  const [endDate, setEndDate] = useState(work.endDate ?? "");
  const [isCurrent, setIsCurrent] = useState(work.isCurrent);
  const [description, setDescription] = useState(work.description ?? "");
  const inputStyle: CSSProperties = {
    ...fieldStyle,
    color: theme.text,
    borderColor: theme.border,
    background: theme.surfaceAlt,
  };
  return (
    <ModalShell
      title="Work Experience"
      onClose={onClose}
      onSave={() =>
        onSave({
          ...work,
          company,
          title,
          startDate,
          endDate: isCurrent ? undefined : endDate,
          isCurrent,
          description: description || undefined,
        })
      }
    >
      <input
        style={inputStyle}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        placeholder="Job Title"
      />
      <input
        style={inputStyle}
        value={company}
        onChange={(event) => setCompany(event.target.value)}
        placeholder="Company"
      />
      <input
        style={inputStyle}
        value={startDate}
        onChange={(event) => setStartDate(event.target.value)}
        placeholder="Start Date (YYYY-MM)"
      />
      {!isCurrent ? (
        <input
          style={inputStyle}
          value={endDate}
          onChange={(event) => setEndDate(event.target.value)}
          placeholder="End Date (YYYY-MM)"
        />
      ) : null}
      <textarea
        style={{ ...inputStyle, minHeight: 60, resize: "vertical" }}
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        placeholder="Description"
        rows={2}
      />
      <label
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 14,
          fontSize: 13,
          color: theme.text,
        }}
      >
        <input
          type="checkbox"
          checked={isCurrent}
          onChange={(event) => setIsCurrent(event.target.checked)}
          style={{ accentColor: theme.primary }}
        />
        Currently working here
      </label>
    </ModalShell>
  );
}

function CertModal({
  certification,
  onSave,
  onClose,
}: {
  certification: Certification;
  onSave: (certification: Certification) => void;
  onClose: () => void;
}) {
  const theme = useThemeColors();
  const [name, setName] = useState(certification.name);
  const [issuer, setIssuer] = useState(certification.issuer);
  const [issueDate, setIssueDate] = useState(certification.issueDate);
  const [credentialId, setCredentialId] = useState(
    certification.credentialId ?? "",
  );
  const [credentialUrl, setCredentialUrl] = useState(
    certification.credentialUrl ?? "",
  );
  const inputStyle: CSSProperties = {
    ...fieldStyle,
    color: theme.text,
    borderColor: theme.border,
    background: theme.surfaceAlt,
  };
  return (
    <ModalShell
      title="Certification"
      onClose={onClose}
      onSave={() =>
        onSave({
          ...certification,
          name,
          issuer,
          issueDate,
          credentialId: credentialId || undefined,
          credentialUrl: credentialUrl || undefined,
        })
      }
    >
      <input
        style={inputStyle}
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Certification Name"
      />
      <input
        style={inputStyle}
        value={issuer}
        onChange={(event) => setIssuer(event.target.value)}
        placeholder="Issuer"
      />
      <input
        style={inputStyle}
        value={issueDate}
        onChange={(event) => setIssueDate(event.target.value)}
        placeholder="Issue Date (YYYY-MM)"
      />
      <input
        style={inputStyle}
        value={credentialId}
        onChange={(event) => setCredentialId(event.target.value)}
        placeholder="Credential ID"
      />
      <input
        style={inputStyle}
        value={credentialUrl}
        onChange={(event) => setCredentialUrl(event.target.value)}
        placeholder="Credential URL"
        inputMode="url"
      />
    </ModalShell>
  );
}
