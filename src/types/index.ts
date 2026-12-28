export type NavView =
  | 'overview'
  | 'jobs'
  | 'tracker'
  | 'outreach'
  | 'answers'
  | 'rates'
  | 'sources';

export type JobStatus =
  | 'new'
  | 'saved'
  | 'applied'
  | 'screening'
  | 'interview'
  | 'offer'
  | 'rejected';

export type SourceId =
  | 'remotive'
  | 'arbeitnow'
  | 'jobicy'
  | 'hn'
  | 'greenhouse'
  | 'ashby'
  | 'workable'
  | 'starter'
  | 'manual';

export type EligibilityTag =
  | 'Worldwide'
  | 'Africa / EMEA'
  | 'WAT-Friendly'
  | 'Lagos Local'
  | 'US/EU Only'
  | 'Unknown';

export type WorkType = 'Contract' | 'Full-Time' | 'Part-Time' | 'Freelance';

export interface ActivityEntry {
  id: string;
  date: string; // ISO
  action: string;
  note?: string;
}

export interface TailoredResumeSnapshot {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  label: string;
  createdAt: string;
  headline: string;
  summary: string;
  selectedExperienceIds: string[];
  selectedProjectIds: string[];
  highlightedSkills: string[];
  customBulletsNote?: string;
  truthfulnessVerified: boolean;
  verifiedSources: string[];
}

export interface Job {
  id: string;
  signature: string;
  title: string;
  company: string;
  location: string;
  url: string;
  source: SourceId;
  sourceLabel: string;
  workType: WorkType;
  eligibility: EligibilityTag;
  salaryText?: string;
  postedAt: string; // ISO
  description: string;
  requirements: string[];
  tags: string[];
  applyInstructions?: string;
  howToApplyUrl?: string;
  // Tracker fields
  status: JobStatus;
  appliedAt?: string;
  followUpDate?: string;
  takeHomeDeadline?: string;
  interviewDate?: string;
  interviewNotes?: string;
  resumeSnapshotId?: string;
  resumeVariantLabel?: string;
  activity: ActivityEntry[];
  isArchived?: boolean;
  duplicateCount?: number;
}

export interface JobAnalysis {
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  improvementTips: string[];
  signals: { label: string; tone: 'green' | 'amber' | 'red' }[];
  howToApplySteps: string[];
  freshnessLabel: '< 24h' | '< 48h' | '< 7d' | 'Older';
  freshnessScore: number;
  eligibilityVerdict: string;
  recommendedPrepStacks: string[];
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  badge?: string;
  period: string;
  bullets: string[];
  keywords: string[];
}

export interface ProjectItem {
  id: string;
  name: string;
  stack: string;
  status: string;
  linkLabel?: string;
  bullets: string[];
  keywords: string[];
}

export interface MasterProfile {
  fullName: string;
  headline: string;
  location: string;
  email: string;
  phone: string;
  links: { label: string; url: string }[];
  summary: string;
  coreSkills: string[];
  skillCategories: { label: string; items: string[] }[];
  experiences: ExperienceItem[];
  projects: ProjectItem[];
  education: string[];
  certifications: string[];
}

export type OutreachChannel = 'LinkedIn' | 'X DM' | 'Cold Email';

export type OutreachStatus =
  | 'Researching'
  | 'Contacted'
  | 'Replied'
  | 'Call Booked'
  | 'Not Interested';

export interface OutreachLead {
  id: string;
  company: string;
  contactName: string;
  role: string;
  location: string;
  focus: string;
  channel: OutreachChannel;
  handleOrEmail: string;
  status: OutreachStatus;
  lastContactedAt?: string;
  notes: string;
}

export interface AnswerItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

export interface PrepQuestion {
  id: string;
  stack: 'Flutter' | 'React Native' | 'Flask / Python' | 'Full-Stack & APIs' | 'Behavioral';
  question: string;
  talkingPoints: string;
}

export interface CronRunLog {
  id: string;
  ranAt: string;
  trigger: 'manual' | 'scheduled';
  totalAdded: number;
  duplicatesSkipped: number;
  sources: {
    source: SourceId;
    label: string;
    fetched: number;
    relevant: number;
    added: number;
    error?: string;
  }[];
}

export interface CronSettings {
  enabled: boolean;
  intervalMinutes: number; // 0 = manual, 15, 30, 60, 360
  enabledSources: Record<'remotive' | 'arbeitnow' | 'jobicy' | 'hn', boolean>;
  lastRunAt?: string;
}

export interface FxRates {
  USD_TO_NGN: number;
  GBP_TO_USD: number;
  EUR_TO_USD: number;
}

export interface AppState {
  version: number;
  profile: MasterProfile;
  jobs: Job[];
  resumeSnapshots: TailoredResumeSnapshot[];
  outreach: OutreachLead[];
  answers: AnswerItem[];
  prepQuestions: PrepQuestion[];
  cronLogs: CronRunLog[];
  cronSettings: CronSettings;
  fxRates: FxRates;
}
