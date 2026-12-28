import type {
  EligibilityTag,
  Job,
  JobAnalysis,
  MasterProfile,
  OutreachChannel,
  OutreachLead,
  TailoredResumeSnapshot,
  WorkType,
} from '../types';

const KNOWN_TECH_KEYWORDS: { key: string; label: string; category: string }[] = [
  { key: 'flutter', label: 'Flutter', category: 'Mobile' },
  { key: 'dart', label: 'Dart', category: 'Mobile' },
  { key: 'react native', label: 'React Native', category: 'Mobile' },
  { key: 'expo', label: 'Expo', category: 'Mobile' },
  { key: 'expo router', label: 'Expo Router', category: 'Mobile' },
  { key: 'riverpod', label: 'Riverpod', category: 'State' },
  { key: 'zustand', label: 'Zustand', category: 'State' },
  { key: 'bloc', label: 'Bloc / Cubit', category: 'State' },
  { key: 'clean architecture', label: 'Clean Architecture', category: 'Architecture' },
  { key: 'python', label: 'Python', category: 'Backend' },
  { key: 'flask', label: 'Flask', category: 'Backend' },
  { key: 'django', label: 'Django', category: 'Backend' },
  { key: 'fastapi', label: 'FastAPI', category: 'Backend' },
  { key: 'node.js', label: 'Node.js', category: 'Backend' },
  { key: 'nodejs', label: 'Node.js', category: 'Backend' },
  { key: 'typescript', label: 'TypeScript', category: 'Language' },
  { key: 'javascript', label: 'JavaScript', category: 'Language' },
  { key: 'react', label: 'React', category: 'Web' },
  { key: 'next.js', label: 'Next.js', category: 'Web' },
  { key: 'nextjs', label: 'Next.js', category: 'Web' },
  { key: 'rest', label: 'REST APIs', category: 'API' },
  { key: 'graphql', label: 'GraphQL', category: 'API' },
  { key: 'websocket', label: 'WebSockets', category: 'Real-time' },
  { key: 'firebase', label: 'Firebase', category: 'Data' },
  { key: 'supabase', label: 'Supabase', category: 'Data' },
  { key: 'postgresql', label: 'PostgreSQL', category: 'Data' },
  { key: 'postgres', label: 'PostgreSQL', category: 'Data' },
  { key: 'sqlalchemy', label: 'SQLAlchemy', category: 'Data' },
  { key: 'sqlite', label: 'SQLite', category: 'Data' },
  { key: 'hive', label: 'Hive', category: 'Data' },
  { key: 'asyncstorage', label: 'AsyncStorage', category: 'Data' },
  { key: 'redis', label: 'Redis', category: 'Data' },
  { key: 'mongodb', label: 'MongoDB', category: 'Data' },
  { key: 'docker', label: 'Docker', category: 'DevOps' },
  { key: 'kubernetes', label: 'Kubernetes', category: 'DevOps' },
  { key: 'aws', label: 'AWS', category: 'Cloud' },
  { key: 'ci/cd', label: 'CI/CD', category: 'Delivery' },
  { key: 'github actions', label: 'GitHub Actions', category: 'Delivery' },
  { key: 'git', label: 'Git', category: 'Delivery' },
  { key: 'pytest', label: 'pytest', category: 'Testing' },
  { key: 'unit test', label: 'Unit Testing', category: 'Testing' },
  { key: 'widget test', label: 'Widget Testing', category: 'Testing' },
  { key: 'integration test', label: 'Integration Testing', category: 'Testing' },
  { key: 'jwt', label: 'JWT', category: 'Auth' },
  { key: 'oauth', label: 'OAuth 2.0', category: 'Auth' },
  { key: 'biometric', label: 'Biometric Auth', category: 'Auth' },
  { key: 'paystack', label: 'Paystack', category: 'Payments' },
  { key: 'stripe', label: 'Stripe', category: 'Payments' },
  { key: 'webhook', label: 'Webhooks', category: 'Payments' },
  { key: 'idempotency', label: 'Idempotency', category: 'Reliability' },
  { key: 'google maps', label: 'Google Maps', category: 'Maps' },
  { key: 'mapbox', label: 'Mapbox', category: 'Maps' },
  { key: 'google play', label: 'Google Play Console', category: 'Delivery' },
  { key: 'app store', label: 'Apple App Store / iOS Release', category: 'Delivery' },
  { key: 'swift', label: 'Swift / Native iOS', category: 'Mobile' },
  { key: 'kotlin', label: 'Kotlin / Native Android', category: 'Mobile' },
  { key: 'sentry', label: 'Sentry', category: 'Observability' },
  { key: 'fastlane', label: 'Fastlane', category: 'Delivery' },
  { key: 'offline', label: 'Offline-first', category: 'Architecture' },
  { key: 'fintech', label: 'Fintech', category: 'Domain' },
  { key: 'e-commerce', label: 'E-commerce', category: 'Domain' },
  { key: 'agile', label: 'Agile', category: 'Process' },
  { key: 'nativewind', label: 'NativeWind', category: 'UI' },
  { key: 'tailwind', label: 'Tailwind CSS', category: 'UI' },
  { key: 'dio', label: 'Dio', category: 'API' },
];

export function stripHtml(raw: string): string {
  return raw
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeSignature(company: string, title: string): string {
  const clean = (s: string) =>
    s
      .toLowerCase()
      .replace(/\b(inc|llc|ltd|limited|corp|technologies|tech|labs|remote|contract|full-time|part-time|senior|junior|mid)\b/g, '')
      .replace(/[^a-z0-9]/g, '');
  return `${clean(company)}__${clean(title)}`;
}

export function classifyEligibility(location: string, description: string): EligibilityTag {
  const loc = location.toLowerCase();
  const text = `${location} ${description}`.toLowerCase();

  if (loc.includes('lagos') || text.includes('lagos, nigeria') || text.includes('lagos hq') || text.includes('hybrid lagos')) {
    if (text.includes('wat-friendly') || text.includes('africa / wat')) return 'WAT-Friendly';
    return 'Lagos Local';
  }
  if (loc.includes('nigeria') || loc.includes('wat') || text.includes('utc+1') || text.includes('wat-friendly')) {
    return 'WAT-Friendly';
  }
  if (
    text.includes('us only') ||
    text.includes('us residents only') ||
    text.includes('must reside in the us') ||
    text.includes('must be authorized to work in the united states') ||
    text.includes('w-2') ||
    text.includes('united states only') ||
    loc === 'usa only' ||
    loc === 'us only' ||
    text.includes('eu citizens only')
  ) {
    return 'US/EU Only';
  }
  if (
    loc.includes('worldwide') ||
    loc.includes('anywhere') ||
    loc.includes('global') ||
    text.includes('remote worldwide') ||
    text.includes('anywhere in the world') ||
    text.includes('hire globally') ||
    text.includes('deel')
  ) {
    return 'Worldwide';
  }
  if (
    loc.includes('africa') ||
    loc.includes('emea') ||
    text.includes('africa welcome') ||
    text.includes('emea') ||
    text.includes('sub-saharan')
  ) {
    return 'Africa / EMEA';
  }
  if (loc.includes('europe') || loc.includes('uk') || loc.includes('berlin') || loc.includes('london')) {
    return 'US/EU Only';
  }
  return 'Unknown';
}

export function detectWorkType(title: string, description: string, rawType?: string): WorkType {
  const text = `${title} ${rawType ?? ''} ${description}`.toLowerCase();
  if (text.includes('freelance')) return 'Freelance';
  if (text.includes('contract') || text.includes('b2b') || text.includes('contractor')) return 'Contract';
  if (text.includes('part-time') || text.includes('part time')) return 'Part-Time';
  return 'Full-Time';
}

export function computeFreshness(postedAt: string): {
  freshnessLabel: '< 24h' | '< 48h' | '< 7d' | 'Older';
  freshnessScore: number;
} {
  const ageHours = (Date.now() - new Date(postedAt).getTime()) / 3600000;
  if (ageHours <= 24) return { freshnessLabel: '< 24h', freshnessScore: 100 };
  if (ageHours <= 48) return { freshnessLabel: '< 48h', freshnessScore: 85 };
  if (ageHours <= 168) return { freshnessLabel: '< 7d', freshnessScore: 60 };
  return { freshnessLabel: 'Older', freshnessScore: 30 };
}

export function relativeTime(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(isoDate).toLocaleDateString('en-GB', { month: 'short', day: 'numeric' });
}

export function analyzeJobFit(job: Job, profile: MasterProfile): JobAnalysis {
  const haystack = `${job.title} ${job.description} ${job.requirements.join(' ')} ${job.tags.join(' ')}`.toLowerCase();
  const profileSkillSet = new Set(profile.coreSkills.map((s) => s.toLowerCase()));

  const matchedMap = new Map<string, string>();
  const missingMap = new Map<string, string>();

  for (const item of KNOWN_TECH_KEYWORDS) {
    // Word-boundary-safe check for short terms like 'git', 'aws', 'dio'
    const escaped = item.key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = item.key.length <= 4 ? new RegExp(`\\b${escaped}\\b`, 'i') : new RegExp(escaped, 'i');
    if (regex.test(haystack)) {
      const hasSkill =
        profileSkillSet.has(item.key) ||
        Array.from(profileSkillSet).some((s) => s === item.label.toLowerCase());
      if (hasSkill) {
        matchedMap.set(item.label, item.label);
      } else {
        missingMap.set(item.label, item.label);
      }
    }
  }

  const matchedSkills = Array.from(matchedMap.values());
  const missingSkills = Array.from(missingMap.values());

  const totalMentioned = matchedSkills.length + missingSkills.length;
  let baseScore = totalMentioned > 0 ? Math.round((matchedSkills.length / totalMentioned) * 100) : 52;

  // Title relevance boost
  const t = job.title.toLowerCase();
  if (t.includes('flutter') || t.includes('react native') || t.includes('expo')) baseScore += 14;
  else if (t.includes('mobile')) baseScore += 10;
  else if (t.includes('flask') || t.includes('full-stack') || t.includes('fullstack')) baseScore += 8;

  // Eligibility adjustment
  if (job.eligibility === 'US/EU Only') baseScore -= 25;
  if (job.eligibility === 'Worldwide' || job.eligibility === 'WAT-Friendly' || job.eligibility === 'Lagos Local') {
    baseScore += 6;
  }

  const matchScore = Math.max(12, Math.min(98, baseScore));

  // Improvement tips
  const improvementTips: string[] = [];
  if (missingSkills.length > 0) {
    improvementTips.push(
      `Your current resume does not explicitly mention: ${missingSkills.slice(0, 4).join(', ')}. Do NOT claim skills you lack — instead highlight closely related experience (or add a small proof-of-work project if this role is a top target).`
    );
  }
  if (t.includes('flutter')) {
    improvementTips.push(
      'Put Wisemonie (Google Play launch, 25+ screens, 15% speed gain, 20 unit tests) and Superstore (Contract Driver App, Riverpod + Clean Architecture) at the very top.'
    );
  }
  if (t.includes('react native') || t.includes('expo')) {
    improvementTips.push(
      'Lead with Shoply (Expo + Next.js + Flask + Paystack webhooks), PostApp (Expo Router + TypeScript + secure JWT storage), and Balms Studios (Agile team).'
    );
  }
  if (haystack.includes('offline') || haystack.includes('sqlite') || haystack.includes('hive')) {
    improvementTips.push(
      'Emphasize Frontlet Ops (470+ offline testimonies, designed for 1,200 members) and Habit Tracker (AsyncStorage schema validation & data recovery).'
    );
  }
  if (haystack.includes('fintech') || haystack.includes('payment') || haystack.includes('wallet')) {
    improvementTips.push(
      'Highlight Veegil Bank (UUID idempotency keys preventing duplicate transactions) and Shoply (server-side Paystack verification + webhooks).'
    );
  }
  if (haystack.includes('senior') || haystack.includes('5+ years')) {
    improvementTips.push(
      'The role leans senior — compensate with concrete shipped metrics (5-star Play Store rating, 50+ bugs fixed, 15% speed gain, active 20-person team) rather than inflating years.'
    );
  }
  if (improvementTips.length === 0) {
    improvementTips.push(
      'Tailor your summary sentence to mirror the company’s domain and keep the top 2 projects closest to their stack.'
    );
  }

  // Signals & red flags
  const signals: { label: string; tone: 'green' | 'amber' | 'red' }[] = [];
  if (job.eligibility === 'US/EU Only') {
    signals.push({ label: 'Restricted residency (US/EU Only)', tone: 'red' });
  } else if (job.eligibility === 'Worldwide' || job.eligibility === 'WAT-Friendly' || job.eligibility === 'Lagos Local') {
    signals.push({ label: `Nigeria/WAT eligible (${job.eligibility})`, tone: 'green' });
  } else {
    signals.push({ label: 'Verify Nigeria remote eligibility', tone: 'amber' });
  }

  if (job.workType === 'Contract' || job.workType === 'Freelance') {
    signals.push({ label: 'Contract / B2B friendly', tone: 'green' });
  }
  if (haystack.includes('equity only') || haystack.includes('unpaid')) {
    signals.push({ label: 'Red flag: Equity-only or unpaid mention', tone: 'red' });
  }
  if (haystack.includes('deel') || haystack.includes('payoneer') || haystack.includes('wise') || haystack.includes('b2b')) {
    signals.push({ label: 'International contractor payout friendly', tone: 'green' });
  }
  if (missingSkills.includes('Apple App Store / iOS Release')) {
    signals.push({ label: 'Mentions iOS App Store release (prep talking point)', tone: 'amber' });
  }

  const { freshnessLabel, freshnessScore } = computeFreshness(job.postedAt);
  if (freshnessLabel === '< 24h' || freshnessLabel === '< 48h') {
    signals.push({ label: `Fresh posting (${freshnessLabel}) — early applicant edge`, tone: 'green' });
  }

  const eligibilityVerdict =
    job.eligibility === 'US/EU Only'
      ? 'Likely blocked by residency/work-authorization rules. Only apply if they confirm B2B international contracting.'
      : job.eligibility === 'Worldwide'
      ? 'Open globally — strong fit from Lagos, Nigeria (WAT / UTC+1).'
      : job.eligibility === 'WAT-Friendly' || job.eligibility === 'Lagos Local'
      ? 'Direct location & timezone match for Lagos, Nigeria (UTC+1).'
      : job.eligibility === 'Africa / EMEA'
      ? 'Africa/EMEA friendly — great timezone alignment with Lagos.'
      : 'Remote eligibility not explicitly stated — confirm Nigeria/WAT compatibility in your message.';

  const howToApplySteps = [
    job.applyInstructions || `Open the listing at ${job.sourceLabel} and review any required application form fields.`,
    `Generate & export your tailored ATS PDF specifically for "${job.title}" at ${job.company}.`,
    'Copy relevant answers from your Answer Bank (timezone overlap, availability, idempotency story).',
    job.workType === 'Contract'
      ? 'Mention immediate B2B / contractor availability (Deel, Wise, Payoneer, or local bank transfer).'
      : 'Lead with your shipped Google Play app (Wisemonie) and end-to-end delivery (Shoply / Superstore).',
    'Log the application in Tracker right after submitting so your day-5 follow-up reminder is scheduled.',
  ];

  const recommendedPrepStacks: string[] = [];
  if (haystack.includes('flutter') || haystack.includes('dart')) recommendedPrepStacks.push('Flutter');
  if (haystack.includes('react native') || haystack.includes('expo')) recommendedPrepStacks.push('React Native');
  if (haystack.includes('flask') || haystack.includes('python')) recommendedPrepStacks.push('Flask / Python');
  if (haystack.includes('api') || haystack.includes('idempotency') || haystack.includes('rest')) {
    recommendedPrepStacks.push('Full-Stack & APIs');
  }
  recommendedPrepStacks.push('Behavioral');

  return {
    matchScore,
    matchedSkills,
    missingSkills,
    improvementTips,
    signals,
    howToApplySteps,
    freshnessLabel,
    freshnessScore,
    eligibilityVerdict,
    recommendedPrepStacks: Array.from(new Set(recommendedPrepStacks)),
  };
}

export function generateTailoredResume(job: Job, profile: MasterProfile): TailoredResumeSnapshot {
  const haystack = `${job.title} ${job.description} ${job.requirements.join(' ')} ${job.tags.join(' ')}`.toLowerCase();

  // Score experiences by keyword overlap
  const scoredExp = profile.experiences
    .map((exp) => ({
      exp,
      score: exp.keywords.reduce((acc, kw) => (haystack.includes(kw) ? acc + 2 : acc), 0),
    }))
    .sort((a, b) => b.score - a.score);

  const scoredProj = profile.projects
    .map((proj) => ({
      proj,
      score: proj.keywords.reduce((acc, kw) => (haystack.includes(kw) ? acc + 2 : acc), 0),
    }))
    .sort((a, b) => b.score - a.score);

  const isFlutter = haystack.includes('flutter');
  const isRN = haystack.includes('react native') || haystack.includes('expo');
  const isFlask = haystack.includes('flask') || haystack.includes('python');

  let headline = profile.headline;
  if (isFlutter && !isRN) headline = 'Mobile & Full-Stack Engineer | Flutter · Dart · Clean Architecture · REST APIs';
  else if (isRN && !isFlutter) headline = 'Mobile & Full-Stack Engineer | React Native (Expo) · TypeScript · Flask';
  else if (isFlask) headline = 'Full-Stack Engineer | Python (Flask) · React Native · Flutter · REST APIs';

  const leadTech = [
    isFlutter ? 'Flutter & Dart (Riverpod, Clean Architecture)' : null,
    isRN ? 'React Native (Expo Router, TypeScript, Zustand)' : null,
    isFlask ? 'Python (Flask, SQLAlchemy, JWT, pytest)' : null,
  ].filter(Boolean);

  const focusPhrase =
    leadTech.length > 0 ? leadTech.join(', ') : 'Flutter, React Native (Expo), and Python (Flask)';

  const domainExtra = haystack.includes('fintech') || haystack.includes('payment')
    ? ' Proven fintech delivery including a Google Play fintech launch (Wisemonie), UUID idempotency keys (Veegil Bank), and server-side Paystack webhook verification.'
    : haystack.includes('offline')
    ? ' Strong offline-first mobile background using Hive, SQLite, and AsyncStorage with schema validation and data recovery.'
    : haystack.includes('map') || haystack.includes('delivery') || haystack.includes('logistics')
    ? ' Built a driver tracking app from scratch with real-time Google Maps location updates and REST status sync.'
    : ' Experienced shipping production UI-to-API features with REST/WebSocket integrations and offline-first storage.';

  const summary = `Full-stack & mobile engineer with 2+ years of hands-on experience delivering ${focusPhrase} applications.${domainExtra} Based in Lagos, Nigeria (WAT / UTC+1), experienced with both agile teams and solo end-to-end delivery.`;

  const analysis = analyzeJobFit(job, profile);
  const highlightedSkills =
    analysis.matchedSkills.length > 0
      ? analysis.matchedSkills
      : ['Flutter', 'React Native', 'Expo', 'Python', 'Flask', 'REST APIs'];

  const selectedExperienceIds = scoredExp.map((e) => e.exp.id);
  const selectedProjectIds = scoredProj.slice(0, 4).map((p) => p.proj.id);

  return {
    id: `snap-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    jobId: job.id,
    jobTitle: job.title,
    company: job.company,
    label: `${job.company} — ${
      job.title.length <= 36
        ? job.title
        : `${job.title.slice(0, job.title.lastIndexOf(' ', 36) > 12 ? job.title.lastIndexOf(' ', 36) : 36)}…`
    }`,
    createdAt: new Date().toISOString(),
    headline,
    summary,
    selectedExperienceIds,
    selectedProjectIds,
    highlightedSkills,
    truthfulnessVerified: true,
    verifiedSources: [
      ...profile.experiences.map((e) => e.company),
      ...profile.projects.map((p) => p.name),
    ],
  };
}

export function generateCoverNote(job: Job, profile: MasterProfile): string {
  const analysis = analyzeJobFit(job, profile);
  const haystack = `${job.title} ${job.description}`.toLowerCase();
  const topProof = haystack.includes('react native') || haystack.includes('expo')
    ? 'my full-stack e-commerce platform Shoply (Expo + React/Next.js + Flask + Paystack webhooks) and Balms Studios mobile app work'
    : haystack.includes('offline')
    ? 'Frontlet Ops (an offline-first Flutter app actively used by a 20-person team handling 470+ records) and Wisemonie on Google Play'
    : 'shipping the Wisemonie fintech app to Google Play (25+ screens, 50+ bugs fixed, 15% speed gain) and building the Superstore driver app with real-time Google Maps tracking';

  return `Hi ${job.company} team,

I'm reaching out about the ${job.title} role. I'm a Full-Stack & Mobile Engineer based in Lagos, Nigeria (WAT / UTC+1) with 2+ years of hands-on experience in Flutter, React Native (Expo), and Python (Flask).

The most relevant proof for your team is ${topProof}. Across my work I match your needs in ${analysis.matchedSkills.slice(0, 5).join(', ') || 'mobile UI, REST APIs, and production delivery'}.

${job.workType === 'Contract' ? "I'm available immediately for contract/B2B engagement and can invoice internationally." : "I'm available to start immediately and collaborate smoothly with remote global or local teams."}

Portfolio: ${profile.links.find((l) => l.label === 'Portfolio')?.url ?? ''}
GitHub: ${profile.links.find((l) => l.label === 'GitHub')?.url ?? ''}
Email: ${profile.email}

Best,
${profile.fullName}`;
}

export function generateOutreachMessage(
  lead: OutreachLead,
  channel: OutreachChannel,
  profile: MasterProfile
): string {
  const portfolio = profile.links.find((l) => l.label === 'Portfolio')?.url ?? 'uchekingsley.vercel.app';
  if (channel === 'X DM') {
    return `Hey ${lead.contactName} — big fan of what ${lead.company} is building around ${lead.focus}. I'm a Flutter / React Native (Expo) + Flask engineer (recently shipped a Google Play fintech app + real-time Google Maps driver app). Open to contract or full-time sprints if you need extra shipping speed: ${portfolio}`;
  }
  if (channel === 'LinkedIn') {
    return `Hi ${lead.contactName}, saw ${lead.company}'s work on ${lead.focus}. I'm a Full-Stack & Mobile Engineer (Flutter, React Native/Expo, Python/Flask) in Lagos working with global remote teams. Happy to share a quick look at my shipped Play Store & Paystack apps if you ever need contract or full-time engineering help.`;
  }
  return `Subject: Mobile & Full-Stack Engineering support for ${lead.company}

Hi ${lead.contactName},

I came across ${lead.company} and noticed your focus on ${lead.focus}.

I'm a Full-Stack & Mobile Engineer based in Lagos, Nigeria (WAT / UTC+1) specializing in Flutter, React Native (Expo), and Python (Flask). Recently I've:
• Shipped a fintech app (Wisemonie) to Google Play — 25+ screens, 50+ bugs resolved, 15% UI-thread speed gain
• Built the Superstore Driver app from scratch with real-time Google Maps tracking and Clean Architecture
• Built Shoply (Expo + Next.js + Flask) with server-side Paystack verification and webhooks

If you have upcoming mobile features, performance cleanup, or a contract sprint coming up, I'd love to chat for 10 minutes.

Portfolio: ${portfolio}
Email: ${profile.email} | Phone: ${profile.phone}

Best regards,
${profile.fullName}`;
}

export function parseQuickImport(rawText: string, url: string, companyInput?: string, titleInput?: string): Job {
  const lines = rawText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const matchedLine = lines.find((l) =>
    /(engineer|developer|flutter|react native|mobile|full-?stack|python|flask)/i.test(l)
  );
  const safeLine = matchedLine
    ? matchedLine.length <= 68
      ? matchedLine
      : `${matchedLine.slice(0, matchedLine.lastIndexOf(' ', 68) > 20 ? matchedLine.lastIndexOf(' ', 68) : 68)}…`
    : undefined;

  const inferredTitle =
    titleInput?.trim() ||
    safeLine ||
    'Imported Mobile / Full-Stack Role';

  const inferredCompany = companyInput?.trim() || 'Direct Import';
  const cleanDesc = stripHtml(rawText);
  const eligibility = classifyEligibility(rawText, rawText);
  const workType = detectWorkType(inferredTitle, cleanDesc);

  const requirements = KNOWN_TECH_KEYWORDS.filter((item) => {
    const escaped = item.key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = item.key.length <= 4 ? new RegExp(`\\b${escaped}\\b`, 'i') : new RegExp(escaped, 'i');
    return regex.test(cleanDesc);
  })
    .slice(0, 10)
    .map((i) => i.label);

  return {
    id: `imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    signature: normalizeSignature(inferredCompany, inferredTitle),
    title: inferredTitle,
    company: inferredCompany,
    location: eligibility === 'Unknown' ? 'See original post' : `Remote — ${eligibility}`,
    url: url.trim() || 'https://linkedin.com/jobs',
    source: 'manual',
    sourceLabel: 'Imported Post',
    workType,
    eligibility,
    postedAt: new Date().toISOString(),
    description: cleanDesc,
    requirements: requirements.length > 0 ? requirements : ['Review full post for exact requirements'],
    tags: [workType, eligibility, ...requirements.slice(0, 3)],
    applyInstructions: 'Imported directly from LinkedIn / X / Instagram / Web post. Verify contact details before applying.',
    status: 'saved',
    activity: [
      {
        id: `act-${Date.now()}`,
        date: new Date().toISOString(),
        action: 'Imported manually',
        note: url ? `Source URL: ${url}` : 'Pasted job post text',
      },
    ],
  };
}
