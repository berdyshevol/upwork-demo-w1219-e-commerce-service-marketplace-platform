export type Lang = 'en' | 'ar';

export type QuestionType = 'select' | 'stepper' | 'toggle';

export interface QuestionOption {
  value: string;
  label_en: string;
  label_ar: string;
  /** Flat amount added to the running subtotal when chosen. */
  priceDelta?: number;
  /** Applied to the running subtotal when chosen (1 = no change). */
  priceMultiplier?: number;
}

export interface Question {
  id: string;
  order: number;
  type: QuestionType;
  required: boolean;
  label_en: string;
  label_ar: string;
  hint_en?: string;
  hint_ar?: string;
  /** select only */
  options?: QuestionOption[];
  /** stepper only */
  min?: number;
  max?: number;
  default?: number;
  includedUnits?: number;
  unitDelta?: number;
  unitLabel_en?: string;
  unitLabel_ar?: string;
  /** toggle only */
  priceDelta?: number;
}

export interface Service {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  icon: string;
  basePrice: number;
  questions: Question[];
}

export interface Zone {
  id: string;
  name_en: string;
  name_ar: string;
  surcharge: number;
}

export interface Provider {
  id: string;
  name: string;
  tagline_en: string;
  tagline_ar: string;
  rating: number;
  reviewCount: number;
  jobsCompleted: number;
  rateMultiplier: number;
  zoneIds: string[];
  /** Slot ids, e.g. "d3-morning" — day offset from today plus window. */
  unavailableSlots: string[];
}

export type WindowId = 'morning' | 'afternoon' | 'evening';

export interface Slot {
  /** `d{0..6}-{window}` — stable regardless of the date it is rendered on. */
  id: string;
  dayOffset: number;
  window: WindowId;
  /** ISO date (YYYY-MM-DD) the offset resolves to for this request. */
  date: string;
}

/** One line of a quote. Lines always sum to the quote total. */
export interface QuoteLine {
  key: string;
  label_en: string;
  label_ar: string;
  amount: number;
}

export interface Quote {
  providerId: string;
  lines: QuoteLine[];
  total: number;
}

export type Answers = Record<string, string>;

export interface Booking {
  ref: string;
  serviceSlug: string;
  answers: Answers;
  zoneId: string;
  slotId: string;
  /** Resolved at booking time so the reference keeps its real date. */
  slotDate: string;
  providerId: string;
  total: number;
  createdAt: string;
}
