export type TrophyConditionType =
  | "courses_completed"
  | "xp_total"
  | "gaming_level"
  | "streak_days"
  | "bounties_claimed"
  | "modules_completed";

export interface Trophy {
  id: string;
  name: string;
  description: string;
  icon: string;
  conditionType: TrophyConditionType;
  conditionValue: number;
  coinReward: number;
}

export const trophyData: Trophy[] = [
  {
    id: "trophy_first_voyage",
    name: "First Voyage",
    description: "Complete your first course to unlock",
    icon: "rocket",
    conditionType: "courses_completed",
    conditionValue: 1,
    coinReward: 50,
  },
  {
    id: "trophy_grand_scholar",
    name: "Grand Scholar",
    description: "Complete 3 courses to unlock",
    icon: "book",
    conditionType: "courses_completed",
    conditionValue: 3,
    coinReward: 100,
  },
  {
    id: "trophy_apex_graduate",
    name: "Apex Graduate",
    description: "Complete 5 courses to unlock",
    icon: "trophy",
    conditionType: "courses_completed",
    conditionValue: 5,
    coinReward: 200,
  },
  {
    id: "trophy_rising_star",
    name: "Rising Star",
    description: "Earn 100 XP to unlock",
    icon: "star",
    conditionType: "xp_total",
    conditionValue: 100,
    coinReward: 25,
  },
  {
    id: "trophy_trailblazer",
    name: "Trailblazer",
    description: "Earn 1,000 XP to unlock",
    icon: "map",
    conditionType: "xp_total",
    conditionValue: 1000,
    coinReward: 100,
  },
  {
    id: "trophy_xp_champion",
    name: "XP Champion",
    description: "Earn 10,000 XP to unlock",
    icon: "crown",
    conditionType: "xp_total",
    conditionValue: 10000,
    coinReward: 500,
  },
  {
    id: "trophy_streak_warrior",
    name: "Streak Warrior",
    description: "Maintain a 3-day streak to unlock",
    icon: "fire",
    conditionType: "streak_days",
    conditionValue: 3,
    coinReward: 50,
  },
  {
    id: "trophy_unstoppable",
    name: "Unstoppable",
    description: "Maintain a 7-day streak to unlock",
    icon: "lightning",
    conditionType: "streak_days",
    conditionValue: 7,
    coinReward: 150,
  },
  {
    id: "trophy_bounty_hunter",
    name: "Bounty Hunter",
    description: "Claim 5 bounties to unlock",
    icon: "target",
    conditionType: "bounties_claimed",
    conditionValue: 5,
    coinReward: 75,
  },
  {
    id: "trophy_master_hunter",
    name: "Master Hunter",
    description: "Claim 20 bounties to unlock",
    icon: "shield",
    conditionType: "bounties_claimed",
    conditionValue: 20,
    coinReward: 200,
  },
  {
    id: "trophy_module_master",
    name: "Module Master",
    description: "Complete 20 modules to unlock",
    icon: "layers",
    conditionType: "modules_completed",
    conditionValue: 20,
    coinReward: 100,
  },
  {
    id: "trophy_scholar_supreme",
    name: "Scholar Supreme",
    description: "Reach gaming level 10 to unlock",
    icon: "gem",
    conditionType: "gaming_level",
    conditionValue: 10,
    coinReward: 300,
  },
];
