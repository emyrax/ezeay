import type { NavIconName } from "../../components/app/NavIcon";
import type { TutorPersona } from "../../types/tutor";

export const TUTOR_PERSONA_OPTIONS: {
  value: TutorPersona;
  label: string;
  icon: NavIconName;
}[] = [
  { value: "patient_tutor", label: "Patient tutor", icon: "heart" },
  { value: "exam_examiner", label: "Exam examiner", icon: "certificate" },
  { value: "study_coach", label: "Study coach", icon: "target" },
];

export function personaLabel(persona: TutorPersona): string {
  return (
    TUTOR_PERSONA_OPTIONS.find((option) => option.value === persona)?.label ??
    "Custom tutor"
  );
}
