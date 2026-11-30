export interface QuestProfile {
  name: string;
  role: string;
  points: number;
  daysStreak: number;
  goalsInMonth: number;
  rankPlace: number;
}

export interface HackathonItem {
  id: string;
  icon: string;
  title: string;
  progress: number;
  scopeLabel: string;
  timeLeft: string;
}

export interface RecommendedChallenge {
  id: string;
  title: string;
  categoryTag: string;
  rating: number;
  reviewCount: number;
  isNew: boolean;
  accent: [string, string];
}

export interface RecentActivityItem {
  id: string;
  title: string;
  rating: number;
  reviewCount: number;
  progress: number;
  timeLeft: string;
  accent: [string, string];
}

export interface StreakDay {
  label: string;
  date: string;
  active: boolean;
}

export interface SpecialChallenge {
  id: string;
  title: string;
  author: string;
  price: number;
  selected: boolean;
}

export const mockQuestProfile: QuestProfile = {
  name: "Suren Dar",
  role: "UI/UX Designer & Developer",
  points: 921,
  daysStreak: 62,
  goalsInMonth: 6,
  rankPlace: 2,
};

export const mockHackathons: HackathonItem[] = [
  {
    id: "smart-gen",
    icon: "flash",
    title: "Smart Gen Hackathon",
    progress: 55,
    scopeLabel: "National Level Hackathon",
    timeLeft: "2 hours left",
  },
  {
    id: "amazon-ml",
    icon: "cube-outline",
    title: "Amazon ML Hackathon",
    progress: 55,
    scopeLabel: "Global Level Hackathon",
    timeLeft: "2 hours left",
  },
  {
    id: "harvard",
    icon: "school-outline",
    title: "Harvard Hackathon",
    progress: 55,
    scopeLabel: "Global Level Hackathon",
    timeLeft: "2 hours left",
  },
];

export const mockRecommended: RecommendedChallenge[] = [
  {
    id: "aws",
    title: "AWS Cloud Technical Questions",
    categoryTag: "AI Tool",
    rating: 4.8,
    reviewCount: 1023,
    isNew: true,
    accent: ["#6D28D9", "#2563EB"],
  },
  {
    id: "frontend",
    title: "Front End Development Mock Interview",
    categoryTag: "AI Tool",
    rating: 4.8,
    reviewCount: 1023,
    isNew: false,
    accent: ["#0EA5E9", "#F97316"],
  },
  {
    id: "hr",
    title: "HR Mock Interview with AI",
    categoryTag: "AI Tool",
    rating: 4.8,
    reviewCount: 1023,
    isNew: false,
    accent: ["#38BDF8", "#6366F1"],
  },
];

export const mockRecent: RecentActivityItem[] = [
  {
    id: "uiux",
    title: "UI/UX Mock Interview",
    rating: 4.8,
    reviewCount: 1023,
    progress: 55,
    timeLeft: "2 hours left",
    accent: ["#7C3AED", "#DB2777"],
  },
  {
    id: "aptitude",
    title: "Aptitude Round Prep",
    rating: 4.8,
    reviewCount: 1023,
    progress: 55,
    timeLeft: "2 hours left",
    accent: ["#F59E0B", "#DC2626"],
  },
];

export const mockStreakDays: StreakDay[] = [
  { label: "Mon", date: "28", active: false },
  { label: "Tue", date: "29", active: false },
  { label: "Wed", date: "30", active: true },
  { label: "Thu", date: "31", active: false },
  { label: "Fri", date: "01", active: false },
  { label: "Sat", date: "02", active: false },
  { label: "Sun", date: "03", active: false },
];

export const mockSpecialChallenges: SpecialChallenge[] = [
  { id: "uiux", title: "UI/UX", author: "Ethan Carter", price: 122, selected: true },
  { id: "cyber", title: "Cyber Security", author: "Mark Boston", price: 122, selected: true },
  { id: "ml", title: "Machine Learning", author: "Ethan Carter", price: 122, selected: false },
  { id: "physics", title: "Physics Primer", author: "Ethan Carter", price: 122, selected: false },
];
