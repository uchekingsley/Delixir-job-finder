import type {
  AnswerItem,
  CronSettings,
  FxRates,
  Job,
  OutreachLead,
  PrepQuestion,
} from '../types';
import { normalizeSignature } from '../services/analyzer';

const hoursAgo = (h: number) => new Date(Date.now() - h * 3600 * 1000).toISOString();
const daysFromNow = (d: number) => new Date(Date.now() + d * 86400 * 1000).toISOString().slice(0, 10);

export const SEED_JOBS: Job[] = [
  {
    id: 'seed-flutter-fintech',
    signature: normalizeSignature('KoraPay Labs', 'Contract Flutter Engineer (Payments & Wallet)'),
    title: 'Contract Flutter Engineer (Payments & Wallet)',
    company: 'KoraPay Labs',
    location: 'Remote — Africa / WAT-Friendly (Lagos HQ)',
    url: 'https://www.google.com/search?q=KoraPay+Flutter+Engineer+careers',
    source: 'starter',
    sourceLabel: 'Starter Lead',
    workType: 'Contract',
    eligibility: 'WAT-Friendly',
    salaryText: '$2,200 – $3,400 / mo (Contract)',
    postedAt: hoursAgo(11),
    description:
      'We are looking for a contract Flutter Engineer to ship wallet, transfers, and merchant payout flows for our mobile app across Nigeria and pan-African markets. You will work directly with backend engineers on REST APIs, idempotency, Clean Architecture, Riverpod state management, and automated widget/unit testing. B2B / contractor invoice supported.',
    requirements: [
      'Flutter & Dart production experience with Clean Architecture and Riverpod',
      'Fintech experience: wallets, idempotency keys, error handling, and Paystack or payment webhooks',
      'REST API integration (Dio), offline caching, and Google Play release experience',
      'Unit and widget tests with CI/CD pipelines (GitHub Actions)',
      'Nice to have: Biometric auth, GraphQL, Sentry observability',
    ],
    tags: ['Flutter', 'Fintech', 'Contract', 'WAT', 'Clean Architecture'],
    applyInstructions:
      'Starter template lead — verify current live opening on company careers page or use Quick-Import to paste the active post.',
    status: 'new',
    activity: [
      { id: 'act-1', date: hoursAgo(11), action: 'Discovered (Starter seed)', note: 'High match for Wisemonie + Veegil Bank experience' },
    ],
  },
  {
    id: 'seed-rn-expo-global',
    signature: normalizeSignature('RoutePulse Technologies', 'React Native (Expo) Mobile Engineer'),
    title: 'React Native (Expo) Mobile Engineer',
    company: 'RoutePulse Technologies',
    location: 'Remote — Worldwide (Async, EMEA overlap)',
    url: 'https://www.google.com/search?q=React+Native+Expo+remote+worldwide+jobs',
    source: 'starter',
    sourceLabel: 'Starter Lead',
    workType: 'Contract',
    eligibility: 'Worldwide',
    salaryText: '$28 – $45 / hr (Contract / Deel)',
    postedAt: hoursAgo(22),
    description:
      'Early-stage logistics SaaS hiring a contract React Native (Expo Router, TypeScript) engineer to build driver tracking and proof-of-delivery features. Experience with Google Maps, offline-first storage (AsyncStorage/SQLite), WebSockets, and Zustand strongly valued. Worldwide remote via Deel.',
    requirements: [
      'React Native with Expo Router, TypeScript, and Zustand',
      'Offline-first mobile patterns with AsyncStorage or SQLite sync queues',
      'Real-time location tracking with Google Maps and WebSockets',
      'Strong REST integration and token storage security',
      'Nice to have: Mapbox, PostHog analytics, Fastlane',
    ],
    tags: ['React Native', 'Expo', 'TypeScript', 'Maps', 'Contract'],
    applyInstructions: 'Starter lead — search or paste the live job post URL via Quick-Import before applying.',
    status: 'saved',
    activity: [
      { id: 'act-2', date: hoursAgo(18), action: 'Saved for review', note: 'Superstore driver app + Habit Tracker are direct matches' },
    ],
  },
  {
    id: 'seed-fullstack-flask',
    signature: normalizeSignature('Mercantile Commerce', 'Full-Stack Engineer (React Native + Python/Flask)'),
    title: 'Full-Stack Engineer (React Native + Python/Flask)',
    company: 'Mercantile Commerce',
    location: 'Lagos, Nigeria (Hybrid) / Remote Nigeria',
    url: 'https://www.google.com/search?q=Flask+React+Native+Lagos+Nigeria+jobs',
    source: 'starter',
    sourceLabel: 'Starter Lead',
    workType: 'Full-Time',
    eligibility: 'Lagos Local',
    salaryText: '₦900k – ₦1.6M / mo',
    postedAt: hoursAgo(34),
    description:
      'Building multi-vendor commerce tools for Nigerian SMEs. We need a product-minded full-stack engineer comfortable owning our customer mobile app (React Native / Expo), admin dashboard (React / Next.js), and Python Flask REST API with SQLAlchemy, JWT auth, Paystack webhooks, and pytest test coverage.',
    requirements: [
      'Python (Flask), SQLAlchemy, JWT/OAuth auth, and pytest',
      'React / Next.js web dashboards + React Native (Expo) mobile apps',
      'Paystack checkout verification and webhook event handling',
      'Git, CI/CD, and cloud deployments (Render / Docker)',
      'Nice to have: PostgreSQL query tuning, Redis queues, Docker',
    ],
    tags: ['Full-Stack', 'Flask', 'React Native', 'Next.js', 'Lagos'],
    applyInstructions: 'Highlight Shoply and PostApp right at the top of your tailored resume.',
    status: 'applied',
    appliedAt: hoursAgo(130),
    followUpDate: daysFromNow(-1), // Overdue follow-up demo so user sees cadence nudge!
    resumeVariantLabel: 'Full-Stack Flask + RN v1',
    activity: [
      { id: 'act-3', date: hoursAgo(130), action: 'Applied', note: 'Sent tailored Full-Stack Flask + RN resume via email' },
    ],
  },
  {
    id: 'seed-flutter-eu-remote',
    signature: normalizeSignature('FieldNote Health', 'Mobile Engineer — Flutter (Offline-First)'),
    title: 'Mobile Engineer — Flutter (Offline-First)',
    company: 'FieldNote Health',
    location: 'Remote — EMEA / Africa Welcome',
    url: 'https://www.google.com/search?q=Flutter+offline-first+EMEA+remote+jobs',
    source: 'starter',
    sourceLabel: 'Starter Lead',
    workType: 'Full-Time',
    eligibility: 'Africa / EMEA',
    salaryText: '€2,800 – €4,200 / mo',
    postedAt: hoursAgo(50),
    description:
      'Digital health company building offline-capable clinic workflow apps for low-connectivity regions across Africa and Europe. You will maintain a Flutter codebase using Clean Architecture, Hive/SQLite local persistence, OAuth 2.0, and robust sync conflict resolution.',
    requirements: [
      'Flutter & Dart with offline-first storage (Hive, SQLite)',
      'Clean Architecture, state management (Riverpod or Bloc)',
      'OAuth 2.0 / JWT authentication and secure local data export',
      'Automated unit, widget, and integration testing',
      'Nice to have: Bloc, Drift, FHIR healthcare APIs',
    ],
    tags: ['Flutter', 'Offline-First', 'EMEA', 'Full-Time'],
    applyInstructions: 'Lead with Frontlet Ops (470+ offline testimonies, designed for 1,200 members) and Wisemonie.',
    status: 'interview',
    appliedAt: hoursAgo(200),
    interviewDate: daysFromNow(2),
    takeHomeDeadline: daysFromNow(1),
    interviewNotes: 'Prep offline sync conflict strategies, Hive vs SQLite tradeoffs, and Riverpod testing.',
    resumeVariantLabel: 'Flutter Offline-First v1',
    activity: [
      { id: 'act-4', date: hoursAgo(200), action: 'Applied', note: 'Applied via company careers page' },
      { id: 'act-5', date: hoursAgo(72), action: 'Moved to Interview', note: 'Technical screen scheduled + small take-home exercise' },
    ],
  },
  {
    id: 'seed-us-only-check',
    signature: normalizeSignature('Northstar Retail', 'Senior Mobile Engineer (US Only)'),
    title: 'Senior Mobile Engineer (US Only)',
    company: 'Northstar Retail',
    location: 'Remote (US residents only, W-2)',
    url: 'https://www.google.com/search?q=React+Native+mobile+engineer+jobs',
    source: 'starter',
    sourceLabel: 'Starter Lead',
    workType: 'Full-Time',
    eligibility: 'US/EU Only',
    salaryText: '$130,000 – $155,000 / yr',
    postedAt: hoursAgo(80),
    description:
      'Must be authorized to work in the United States and reside in a US timezone. W-2 full-time role building retail mobile apps in React Native, TypeScript, GraphQL, and AWS.',
    requirements: ['React Native', 'TypeScript', 'GraphQL', 'AWS', 'Kubernetes', '5+ years experience'],
    tags: ['React Native', 'US Only'],
    applyInstructions: 'Flagged as US-only residency. Skip unless they later offer B2B international contracting.',
    status: 'new',
    activity: [
      { id: 'act-6', date: hoursAgo(80), action: 'Discovered (Starter seed)', note: 'Auto-flagged as US/EU Restricted' },
    ],
  },
];

export const SEED_OUTREACH: OutreachLead[] = [
  {
    id: 'out-1',
    company: 'Paystack-ecosystem Logistics Startup',
    contactName: 'Head of Engineering',
    role: 'Engineering Lead / CTO',
    location: 'Lagos, Nigeria',
    focus: 'Real-time rider tracking & Flutter mobile app',
    channel: 'LinkedIn',
    handleOrEmail: 'linkedin.com/search/results/people/?keywords=CTO%20logistics%20Lagos',
    status: 'Researching',
    notes: 'Pitch Superstore driver app (Google Maps + Riverpod) and Wisemonie Play Store launch.',
  },
  {
    id: 'out-2',
    company: 'Global Seed-Stage Fintech (YC / Africa)',
    contactName: 'Founder',
    role: 'Co-Founder & CEO',
    location: 'Remote / London / Lagos',
    focus: 'MVP cross-platform mobile + Python API',
    channel: 'X DM',
    handleOrEmail: '@founder_handle',
    status: 'Contacted',
    lastContactedAt: hoursAgo(96),
    notes: 'Send short Loom / portfolio link showing Shoply Paystack webhooks + Veegil Bank idempotency.',
  },
  {
    id: 'out-3',
    company: 'SME Commerce Studio',
    contactName: 'Product Manager',
    role: 'VP Product',
    location: 'Remote — EMEA',
    focus: 'Contract React Native (Expo) feature sprint',
    channel: 'Cold Email',
    handleOrEmail: 'hiring@company-example.com',
    status: 'Researching',
    notes: 'Highlight ability to own UI-to-API independently without blocking backend team.',
  },
];

export const SEED_ANSWERS: AnswerItem[] = [
  {
    id: 'ans-1',
    category: 'Logistics & Timezone',
    question: 'Where are you based and how do you handle remote timezone overlap?',
    answer:
      "I'm based in Lagos, Nigeria (WAT / UTC+1), which overlaps cleanly with full UK and European business hours and gives 4–5 hours of live overlap with US East Coast mornings. I work async-first with crisp daily written updates.",
  },
  {
    id: 'ans-2',
    category: 'Contract & Availability',
    question: 'What is your availability and preferred engagement model?',
    answer:
      'I am available for immediate start on contract, freelance, or full-time remote roles. I can invoice internationally as an independent contractor (B2B / Deel / Payoneer / Wise / local bank transfer for Nigeria).',
  },
  {
    id: 'ans-3',
    category: 'Technical Highlight',
    question: 'Tell us about a challenging bug or reliability problem you solved.',
    answer:
      'In my mock banking app (Veegil Bank), I implemented UUID-based idempotency keys to prevent duplicate financial transactions on flaky network retries, combined with unified API error parsing. At Wisemonie, I resolved 50+ production bugs and reduced UI-thread load for a 15% speed gain on a live Google Play fintech app.',
  },
  {
    id: 'ans-4',
    category: 'Full-Stack Value',
    question: 'Why hire you for a mobile or full-stack role?',
    answer:
      'I build end-to-end from UI to API — shipping production Flutter and React Native (Expo) apps backed by Python (Flask) REST APIs, JWT/OAuth 2.0 auth, Paystack webhooks, and offline-first storage. That means fewer handoff bottlenecks for small, fast-moving product teams.',
  },
  {
    id: 'ans-5',
    category: 'Compensation',
    question: 'What are your rate or salary expectations?',
    answer:
      'For international contract roles, I typically look at scope and duration (open to hourly, monthly retainer, or milestone pricing). Based on the responsibilities and location flexibility of this role, could you share the budgeted range so we can align early?',
  },
];

export const SEED_PREP: PrepQuestion[] = [
  {
    id: 'prep-1',
    stack: 'Flutter',
    question: 'How do you structure a Flutter app with Clean Architecture and Riverpod?',
    talkingPoints:
      'Separate Presentation (widgets + providers/controllers), Domain (entities, repositories, use cases), and Data (remote Dio sources, Hive/SQLite cache, DTO mapping). Reference Superstore driver app & Veegil Bank.',
  },
  {
    id: 'prep-2',
    stack: 'Flutter',
    question: 'How did you cut UI-thread load by 15% at Wisemonie?',
    talkingPoints:
      'Explain profiling rebuilds, keeping heavy JSON parsing/transformations off the frame build path, narrowing widget rebuild scopes with selectors/const constructors, and verifying with DevTools + unit tests.',
  },
  {
    id: 'prep-3',
    stack: 'React Native',
    question: 'How do you handle offline-first persistence and recovery in Expo?',
    talkingPoints:
      'Reference Habit Tracker (AsyncStorage with schema validation and data recovery) and explain migration/corrupt-state guards, optimistic UI updates, and retry queues when connectivity returns.',
  },
  {
    id: 'prep-4',
    stack: 'React Native',
    question: 'How do you store JWT auth tokens securely in Expo Router apps?',
    talkingPoints:
      'Reference PostApp: never leave auth tokens in plain AsyncStorage; store them in encrypted secure storage, attach Bearer headers via interceptor, and handle 401 refresh/logout redirects at the layout boundary.',
  },
  {
    id: 'prep-5',
    stack: 'Flask / Python',
    question: 'How do you verify Paystack payments safely on a Flask backend?',
    talkingPoints:
      'Never trust client-side success callbacks alone. Verify transaction references server-side against Paystack API, validate webhook HMAC-SHA512 signatures, and make webhook processing idempotent.',
  },
  {
    id: 'prep-6',
    stack: 'Full-Stack & APIs',
    question: 'Why are idempotency keys essential for fintech and mobile apps on flaky networks?',
    talkingPoints:
      'On unstable mobile connections, timeouts can happen after the server commits a charge. Sending a client-generated UUID idempotency key ensures retries return the original result instead of double-charging (Veegil Bank).',
  },
  {
    id: 'prep-7',
    stack: 'Behavioral',
    question: 'How do you ship reliably when working solo vs. inside an Agile team?',
    talkingPoints:
      'Contrast Frontlet Ops (solo end-to-end delivery used by 20-person team) and Superstore (pairing with lead developer on Main app) with Balms Studios (5-engineer Agile team with daily stand-ups).',
  },
];

export const DEFAULT_CRON_SETTINGS: CronSettings = {
  enabled: true,
  intervalMinutes: 60,
  enabledSources: {
    remotive: true,
    arbeitnow: true,
    jobicy: true,
    hn: true,
  },
};

export const DEFAULT_FX_RATES: FxRates = {
  USD_TO_NGN: 1550,
  GBP_TO_USD: 1.27,
  EUR_TO_USD: 1.09,
};
