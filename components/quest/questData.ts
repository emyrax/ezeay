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

export const QUEST_LAYOUT = {
  sidebarWidth: 284,
  railWidth: 64,
  drawerWidth: 220,
  rightRailWidth: 320,
  topBarHeight: 64,
  cardRadius: 20,
  innerRadius: 14,
  pillRadius: 9999,
  buttonRadius: 12,
} as const;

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
    icon: "bolt",
    title: "Smart Gen Hackathon",
    progress: 55,
    scopeLabel: "National Level Hackathon",
    timeLeft: "2 hours left",
  },
  {
    id: "amazon-ml",
    icon: "layers",
    title: "Amazon ML Hackathon",
    progress: 55,
    scopeLabel: "Global Level Hackathon",
    timeLeft: "2 hours left",
  },
  {
    id: "harvard",
    icon: "school",
    title: "Harvard Hackathon",
    progress: 55,
    scopeLabel: "Global Level Hackathon",
    timeLeft: "2 hours left",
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
