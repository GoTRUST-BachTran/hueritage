export const queryKeys = {
  // Auth & Profile
  profile: (userId: string) => ["profile", userId] as const,

  // Family
  family: {
    all: ["family"] as const,
    detail: (familyId: string) => ["family", familyId] as const,
    members: (familyId: string) => ["family", familyId, "members"] as const,
  },

  // Children
  children: {
    all: (familyId: string) => ["children", familyId] as const,
    detail: (childId: string) => ["children", "detail", childId] as const,
  },

  // Tracking
  feeding: {
    all: (childId: string) => ["feeding", childId] as const,
    today: (childId: string, date: string) =>
      ["feeding", childId, "day", date] as const,
    week: (childId: string, weekStart: string) =>
      ["feeding", childId, "week", weekStart] as const,
  },

  sleep: {
    all: (childId: string) => ["sleep", childId] as const,
    today: (childId: string, date: string) =>
      ["sleep", childId, "day", date] as const,
    week: (childId: string, weekStart: string) =>
      ["sleep", childId, "week", weekStart] as const,
  },

  diaper: {
    all: (childId: string) => ["diaper", childId] as const,
    today: (childId: string, date: string) =>
      ["diaper", childId, "day", date] as const,
    week: (childId: string, weekStart: string) =>
      ["diaper", childId, "week", weekStart] as const,
  },

  growth: (childId: string) => ["growth", childId] as const,

  checklist: {
    tasks: (childId: string, date: string) =>
      ["checklist", childId, date] as const,
    streak: (childId: string) => ["checklist", "streak", childId] as const,
  },

  milestones: (childId: string) => ["milestones", childId] as const,
  vaccination: (childId: string) => ["vaccination", childId] as const,

  supplements: {
    presets: ["supplements", "presets"] as const,
    child: (childId: string) => ["supplements", childId] as const,
    logs: (childId: string, date: string) =>
      ["supplements", childId, "logs", date] as const,
  },

  health: {
    records: (childId: string) => ["health", childId] as const,
    doctors: (childId: string) => ["health", childId, "doctors"] as const,
    medicines: (childId: string) => ["health", childId, "medicines"] as const,
  },

  foodIntro: (childId: string) => ["food-intro", childId] as const,

  // Content (global, staleTime dài)
  recipes: {
    all: ["recipes"] as const,
    filtered: (filters: Record<string, unknown>) =>
      ["recipes", filters] as const,
  },
  activities: {
    all: ["activities"] as const,
    filtered: (filters: Record<string, unknown>) =>
      ["activities", filters] as const,
  },
  articles: {
    all: ["articles"] as const,
    detail: (id: string) => ["articles", id] as const,
  },

  // Community
  community: {
    questions: (filters?: Record<string, unknown>) =>
      ["community", "questions", filters] as const,
    detail: (id: string) => ["community", id] as const,
  },

  // AI
  aiChat: {
    sessions: (userId: string) => ["ai-chat", userId] as const,
    messages: (sessionId: string) =>
      ["ai-chat", "messages", sessionId] as const,
  },

  // System
  notifications: (userId: string) => ["notifications", userId] as const,
  shoppingList: (familyId: string) => ["shopping", familyId] as const,
  todaySummary: (childId: string, date: string) =>
    ["summary", childId, date] as const,
} as const;
