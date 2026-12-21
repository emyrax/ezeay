export type CollarType = "white" | "yellow" | "both";

export type Availability =
  | "open_to_work"
  | "open_to_learn"
  | "open_to_mentor"
  | "not_looking";

export interface Education {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  description?: string;
}

export interface WorkExperience {
  id: string;
  company: string;
  title: string;
  employmentType:
    | "full-time"
    | "part-time"
    | "contract"
    | "internship"
    | "self-employed";
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  description?: string;
  location?: string;
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate?: string;
  credentialId?: string;
  credentialUrl?: string;
}

export interface ProfileCourse {
  id: string;
  title: string;
  progress?: number;
  icon?: string;
  category?: string;
}

/** Profile shape used by the onboarding flow before data reaches the API. */
export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string | null;
  status?: string;
  createdAt?: string | Date;
  xp?: number;
  coins?: number;
  gamingLevel?: number;
  rank?: string;
  nextLevelXp?: number;
  courses?: unknown[];
  earnedTrophies?: string[];
  subjects?: string[];
  interests?: string[];
  learningGoals?: string[];
  school?: string | null;
  university?: string | null;
  appLanguage?: string | null;
  targetLanguage?: string | null;
  birthday?: string | null;
  country?: string | null;
  region?: string | null;
  schoolType?: string | null;
  grade?: string | null;
  degree?: string | null;
  majorCourse?: string | null;
  educationLevel?: string | null;
  level?: string | null;
  professionalInfoEnabled?: boolean;
  skills?: string[];
  tradeSkills?: string[];
  languages?: string[];
  availability?: Availability;
  collarType?: CollarType;
  industry?: string | null;
  jobTitle?: string | null;
  company?: string | null;
  department?: string | null;
  yearsOfTradeExperience?: number | null;
  headline?: string | null;
  bio?: string | null;
  location?: string | null;
  website?: string | null;
  linkedInUrl?: string | null;
  education?: Education[];
  workExperience?: WorkExperience[];
  certifications?: Certification[];
  onBoarded?: boolean;
}
