import type { ProductId } from './products.ts';

export type Comfort = 'comfortable' | 'mild' | 'irritated';
export type Improvement = 'worse' | 'same' | 'some' | 'clear';
export type Answers = { used?: boolean; comfort?: Comfort; improvement?: Improvement };
export type CheckIn = Answers & { date: string };
export type Routine = { productId: ProductId; startDate: string; price?: number; entries: CheckIn[] };
export type Journal = { active?: ProductId; routines: Partial<Record<ProductId, Routine>> };
export type Guidance = { kind: 'monitor' | 'review' | 'seek'; reason: string; action: string };

export const guidanceTitles = {
  monitor: 'Continue monitoring',
  review: 'Reassess your routine',
  seek: 'Seek qualified guidance',
} as const;
export const comfortLabels = { comfortable: 'Comfortable', mild: 'Mild discomfort', irritated: 'Irritated' };
export const improvementLabels = { worse: 'Worse', same: 'No change', some: 'A little better', clear: 'Clearly better' };

const dayMs = 86_400_000;
const sampleDays = 14;

export function dateKey(date = new Date()): string {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

export function addDays(key: string, amount: number): string {
  return new Date(Date.parse(key) + amount * dayMs).toISOString().slice(0, 10);
}

export function dayCount(start: string, end: string): number {
  return Math.round((Date.parse(end) - Date.parse(start)) / dayMs);
}

export function formatDate(key: string, options?: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('en-IN', {
    ...(options ?? { day: 'numeric', month: 'short' }), timeZone: 'UTC',
  }).format(new Date(key));
}

export function routineEntries(routine: Routine, today: string): CheckIn[] {
  return routine.entries.filter(({ date }) => date >= routine.startDate && date <= today)
    .sort((a, b) => a.date.localeCompare(b.date));
}

export function isComplete(entry: Answers): entry is Required<Answers> {
  return entry.used !== undefined && entry.comfort !== undefined && entry.improvement !== undefined;
}

export function selectGuidance(entries: CheckIn[], today: string): Guidance {
  const ordered = [...entries].filter(({ date }) => date <= today)
    .sort((a, b) => b.date.localeCompare(a.date));
  const comfortReports = ordered.filter(({ comfort }) => comfort !== undefined);
  const latestComfort = comfortReports[0];
  const recentDiscomfort = comfortReports.filter(
    ({ date, comfort }) => date >= addDays(today, -6) && comfort !== 'comfortable',
  );
  const recent = ordered.filter(({ date }) => date >= addDays(today, -6));
  const improvement = ordered.find((entry) => entry.improvement !== undefined)?.improvement;

  if (latestComfort?.comfort === 'irritated') {
    return {
      kind: 'seek',
      reason: 'Your latest comfort report shows irritation. That takes priority over any improvement you reported.',
      action: 'Stop using the product and seek advice from a qualified clinician or pharmacist. For a severe or rapidly worsening reaction, seek urgent care.',
    };
  }
  if (latestComfort?.comfort === 'mild' && recentDiscomfort.length >= 2) {
    return {
      kind: 'seek',
      reason: 'You logged discomfort at least twice in the last seven days, including on your latest comfort check.',
      action: 'Pause the product and ask a qualified clinician or pharmacist for advice before using it again.',
    };
  }
  if (latestComfort?.comfort === 'mild') {
    return {
      kind: 'review',
      reason: 'Your latest comfort check shows mild discomfort. That matters even if your concern is improving.',
      action: 'Pause if you suspect the product is causing the discomfort. Seek qualified advice if it persists, returns or worsens.',
    };
  }
  if (improvement === 'worse') {
    return {
      kind: 'review',
      reason: 'Your latest progress report says the concern has worsened.',
      action: 'Review the product instructions and recent changes in your routine. If the concern keeps worsening or becomes painful, ask a qualified clinician for advice.',
    };
  }
  const progressReports = recent.filter((entry) => entry.improvement !== undefined);
  if (progressReports.length >= 5 && progressReports.every((entry) => entry.improvement === 'same')) {
    return {
      kind: 'review',
      reason: 'Your last week includes at least five progress reports with no noticeable change.',
      action: 'Check whether your routine has been consistent and whether the product fits your concern. Change can take time. Follow the pack directions and seek advice if you are unsure.',
    };
  }
  if (recent.filter(({ used }) => used === false).length >= 3) {
    return {
      kind: 'review',
      reason: 'You reported skipping the product at least three times in the last week, which makes the pattern harder to interpret.',
      action: 'Check the pack directions and consider what made the routine hard to use. Never use extra product to make up for a skipped day.',
    };
  }
  if (recent.length === 0) {
    return {
      kind: 'monitor',
      reason: 'The Compass needs a recent check-in to understand how your routine feels.',
      action: 'Record product use, comfort and any noticeable change to get more specific guidance.',
    };
  }
  if (!latestComfort || latestComfort.date < addDays(today, -6)) {
    return {
      kind: 'monitor',
      reason: 'You have logged activity recently, but there is no recent comfort report.',
      action: 'Add a comfort rating to capture how your skin or scalp is tolerating the product.',
    };
  }
  return {
    kind: 'monitor',
    reason: improvement === 'some' || improvement === 'clear'
      ? 'You noticed improvement and your recent check-ins show no ongoing discomfort.'
      : 'Your recent check-ins show no ongoing discomfort or worsening.',
    action: 'Keep logging comfort and progress separately. Follow the pack directions and pause if irritation develops.',
  };
}

export function makeDemo(today: string): Routine {
  const startDate = addDays(today, -sampleDays);
  return {
    productId: 'wash', startDate, price: 349,
    entries: Array.from({ length: sampleDays }, (_, index) => ({
      date: addDays(startDate, index),
      used: index !== 2 && index !== 8,
      comfort: index === 6 ? 'mild' : 'comfortable',
      improvement: index < 4 ? 'same' : index < 12 ? 'some' : 'clear',
    })),
  };
}

export function updateEntry(entries: CheckIn[], date: string, answer: Answers): CheckIn[] {
  const previous = entries.find((entry) => entry.date === date);
  return [...entries.filter((entry) => entry.date !== date), { ...previous, ...answer, date }];
}
