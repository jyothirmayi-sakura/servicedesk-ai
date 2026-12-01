// Impact and urgency use a 1-3 scale: 1 = High, 2 = Medium, 3 = Low.
export type Level = 1 | 2 | 3;

// Priority 1 = Critical ... 5 = Planning (ITIL-style impact x urgency matrix).
export type Priority = 1 | 2 | 3 | 4 | 5;

export function calculatePriority(impact: Level, urgency: Level): Priority {
  return (impact + urgency - 1) as Priority;
}

export const PRIORITY_LABELS: Record<Priority, string> = {
  1: "Critical",
  2: "High",
  3: "Medium",
  4: "Low",
  5: "Planning",
};

// Hours allowed to resolve a ticket for each priority.
export const SLA_HOURS: Record<Priority, number> = {
  1: 4,
  2: 8,
  3: 24,
  4: 72,
  5: 120,
};

export function calculateSlaDueAt(priority: Priority, from: Date = new Date()): Date {
  return new Date(from.getTime() + SLA_HOURS[priority] * 60 * 60 * 1000);
}

export function isSlaBreached(slaDueAt: Date, status: string, now: Date = new Date()): boolean {
  if (status === "Resolved" || status === "Closed") return false;
  return now.getTime() > slaDueAt.getTime();
}

export const STATUSES = ["New", "In Progress", "On Hold", "Resolved", "Closed"] as const;
export type Status = (typeof STATUSES)[number];

