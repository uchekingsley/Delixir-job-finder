import fs from 'node:fs/promises';
import path from 'node:path';

const OUTPUT_PATH = path.resolve('public/jobs-feed.json');
const MAX_JOBS = 120;
const MAX_AGE_DAYS = 21;

const RELEVANCE_REGEX =
  /\b(flutter|dart|react native|expo|mobile engineer|mobile developer|ios.*android|android.*ios|flask|full[- ]?stack|python.*developer|next\.js|typescript.*developer)\b/i;

const EXCLUDE_REGEX =
  /\b(account executive|sales manager|recruiter|designer only|copywriter|customer support)\b/i;

function stripHtml(raw = '') {
  return String(raw)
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

function normalizeSignature(company = '', title = '') {
  const clean = (s) =>
    String(s)
      .toLowerCase()
      .replace(
        /\b(inc|llc|ltd|limited|corp|technologies|tech|labs|remote|contract|full-time|part-time|senior|junior|mid)\b/g,
        ''
      )
      .replace(/[^a-z0-9]/g, '');
  return `${clean(company)}__${clean(title)}`;
}

function classifyEligibility(location = '', description = '') {
  const loc = String(location).toLowerCase();
  const text = `${location} ${description}`.toLowerCase();

  if (
    loc.includes('lagos') ||
    text.includes('lagos, nigeria') ||
    text.includes('lagos hq') ||
    text.includes('hybrid lagos')
  ) {
    if (text.includes('wat-friendly') || text.includes('africa / wat')) return 'WAT-Friendly';
    return 'Lagos Local';
  }
  if (
    loc.includes('nigeria') ||
    loc.includes('wat') ||
    text.includes('utc+1') ||
    text.includes('wat-friendly')
  ) {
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

function detectWorkType(title = '', description = '', rawType = '') {
  const text = `${title} ${rawType} ${description}`.toLowerCase();
  if (text.includes('freelance')) return 'Freelance';
  if (text.includes('contract') || text.includes('b2b') || text.includes('contractor')) return 'Contract';
  if (text.includes('part-time') || text.includes('part time')) return 'Part-Time';
  return 'Full-Time';
}

function isRelevant(candidate) {
  const hay = `${candidate.title} ${(candidate.tags ?? []).join(' ')}`;
  if (EXCLUDE_REGEX.test(candidate.title)) return false;
  return (
    RELEVANCE_REGEX.test(hay) ||
    /\b(flutter|react native|expo|flask)\b/i.test(candidate.description)
  );
}

function toJob(candidate) {
  const cleanDesc = stripHtml(candidate.description).slice(0, 2200);
  const eligibility = classifyEligibility(candidate.location, cleanDesc);
  const workType = detectWorkType(candidate.title, cleanDesc, candidate.rawType);
  const signature = normalizeSignature(candidate.company, candidate.title);

  return {
    id: `${candidate.source}-${signature.slice(0, 28)}-${Math.abs(hashString(candidate.url)).toString(36)}`,
    signature,
    title: String(candidate.title).trim(),
    company: String(candidate.company).trim(),
    location: String(candidate.location || 'Remote').trim(),
    url: candidate.url,
    source: candidate.source,
    sourceLabel: candidate.sourceLabel,
    workType,
    eligibility,
    ...(candidate.salaryText ? { salaryText: candidate.salaryText } : {}),
    postedAt: candidate.postedAt || new Date().toISOString(),
    description: cleanDesc,
    requirements: (candidate.tags ?? []).slice(0, 8),
    tags: Array.from(new Set([workType, ...(candidate.tags ?? []).slice(0, 4)])),
    applyInstructions: `Open the original listing on ${candidate.sourceLabel} to submit your application.`,
    status: 'new',
    activity: [
      {
        id: `act-${signature.slice(0, 12)}`,
        date: new Date().toISOString(),
        action: `Discovered via GitHub Cron (${candidate.sourceLabel})`,
      },
    ],
  };
}

function hashString(str = '') {
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}

async function fetchJsonWithTimeout(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'DelixirJobFinderBot/1.0 (https://github.com/uchekingsley/Delixir-job-finder)',
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchRemotive() {
  const data = await fetchJsonWithTimeout(
    'https://remotive.com/api/remote-jobs?category=software-dev&limit=80'
  );
  return (data.jobs ?? []).map((j) => ({
    title: j.title,
    company: j.company_name,
    location: j.candidate_required_location || 'Remote',
    url: j.url,
    source: 'remotive',
    sourceLabel: 'Remotive',
    postedAt: j.publication_date || new Date().toISOString(),
    description: j.description || '',
    salaryText: j.salary,
    rawType: j.job_type,
    tags: j.tags,
  }));
}

async function fetchArbeitnow() {
  const data = await fetchJsonWithTimeout('https://www.arbeitnow.com/api/job-board-api');
  return (data.data ?? []).map((j) => ({
    title: j.title,
    company: j.company_name,
    location: `${j.remote ? 'Remote · ' : ''}${j.location || 'Europe/Global'}`,
    url: j.url,
    source: 'arbeitnow',
    sourceLabel: 'Arbeitnow',
    postedAt: j.created_at ? new Date(j.created_at * 1000).toISOString() : new Date().toISOString(),
    description: j.description || '',
    rawType: j.job_types?.join(' '),
    tags: j.tags,
  }));
}

async function fetchJobicy() {
  const data = await fetchJsonWithTimeout(
    'https://jobicy.com/api/v2/remote-jobs?count=50&tag=engineering'
  );
  return (data.jobs ?? []).map((j) => ({
    title: j.jobTitle,
    company: j.companyName,
    location: j.jobGeo || 'Remote',
    url: j.url,
    source: 'jobicy',
    sourceLabel: 'Jobicy',
    postedAt: j.pubDate || new Date().toISOString(),
    description: j.jobDescription || '',
    rawType: j.jobType?.join(' '),
    tags: j.jobIndustry,
  }));
}

async function fetchHackerNewsHiring() {
  const storyData = await fetchJsonWithTimeout(
    'https://hn.algolia.com/api/v1/search_by_date?query=Ask%20HN%20Who%20is%20hiring&tags=story&hitsPerPage=3'
  );
  const story = storyData.hits?.find((h) => /who is hiring/i.test(h.title));
  if (!story) return [];

  const commentsData = await fetchJsonWithTimeout(
    `https://hn.algolia.com/api/v1/search?tags=comment,story_${story.objectID}&query=flutter%20OR%20%22react%20native%22%20OR%20flask&hitsPerPage=30`
  );

  return (commentsData.hits ?? [])
    .filter((c) => c.comment_text)
    .map((c) => {
      const text = stripHtml(c.comment_text || '');
      const parts = text.split('|').map((p) => p.trim());
      const company = parts[0]?.slice(0, 48) || 'HN Startup';
      const title = parts[1]?.slice(0, 68) || 'Mobile / Full-Stack Engineer';
      const location =
        parts.find((p) => /(remote|lagos|worldwide|emea|europe|us|contract)/i.test(p)) ||
        'Remote / See post';
      return {
        title,
        company,
        location,
        url: `https://news.ycombinator.com/item?id=${c.objectID}`,
        source: 'hn',
        sourceLabel: 'HN Who is Hiring',
        postedAt: c.created_at || new Date().toISOString(),
        description: text,
        tags: ['Startup', 'Direct Founder/Eng'],
      };
    });
}

const GREENHOUSE_BOARDS = [
  { company: 'Moniepoint', slug: 'moniepoint', lagosHint: true },
  { company: 'Turing', slug: 'turing', lagosHint: false },
  { company: 'Wise', slug: 'wise', lagosHint: false },
  { company: 'Stripe', slug: 'stripe', africaFilter: true },
];

const ASHBY_BOARDS = [
  { company: 'LemFi', slug: 'lemfi' },
  { company: 'Taptap Send', slug: 'taptapsend' },
];

const WORKABLE_BOARDS = [
  { company: 'FairMoney', slug: 'fairmoney' },
  { company: 'Kuda', slug: 'kuda' },
  { company: 'Paystack', slug: 'paystack' },
  { company: 'Flutterwave', slug: 'flutterwave' },
  { company: 'Nomba', slug: 'nomba' },
];

async function fetchGreenhouseBoard({ company, slug, lagosHint, africaFilter }) {
  const data = await fetchJsonWithTimeout(
    `https://boards-api.greenhouse.io/v1/boards/${slug}/jobs?content=true`
  );
  return (data.jobs ?? [])
    .filter((j) => {
      if (!africaFilter) return true;
      const loc = (j.location?.name ?? '').toLowerCase();
      return /(nigeria|lagos|africa|emea|remote|dublin|london)/i.test(loc);
    })
    .map((j) => ({
      title: j.title,
      company,
      location: j.location?.name || (lagosHint ? 'Lagos / Remote' : 'Remote'),
      url: j.absolute_url,
      source: 'greenhouse',
      sourceLabel: `${company} (Greenhouse)`,
      postedAt: j.updated_at || new Date().toISOString(),
      description: j.content || `${company} role in ${j.location?.name || 'Remote'}`,
      tags: ['ATS Direct', company],
    }));
}

async function fetchAshbyBoard({ company, slug }) {
  const data = await fetchJsonWithTimeout(
    `https://api.ashbyhq.com/posting-api/job-board/${slug}`
  );
  return (data.jobs ?? []).map((j) => ({
    title: j.title,
    company,
    location: `${j.isRemote ? 'Remote · ' : ''}${j.location || 'Global'}`,
    url: j.jobUrl,
    source: 'ashby',
    sourceLabel: `${company} (Ashby)`,
    postedAt: j.publishedAt || new Date().toISOString(),
    description: stripHtml(j.descriptionPlain || j.descriptionHtml || `${company} opening`),
    rawType: j.employmentType || '',
    tags: ['ATS Direct', company],
  }));
}

async function fetchWorkableBoard({ company, slug }) {
  const data = await fetchJsonWithTimeout(
    `https://apply.workable.com/api/v1/widget/accounts/${slug}`
  );
  return (data.jobs ?? []).map((j) => ({
    title: j.title,
    company,
    location: `${j.telecommuting ? 'Remote · ' : ''}${[j.city, j.country].filter(Boolean).join(', ') || 'Lagos / Nigeria'}`,
    url: j.url || j.shortlink,
    source: 'workable',
    sourceLabel: `${company} (Workable)`,
    postedAt: j.published_on ? new Date(j.published_on).toISOString() : new Date().toISOString(),
    description: `${company} — ${j.title}. Department: ${j.department || 'Engineering'}. Location: ${[j.city, j.country].filter(Boolean).join(', ') || 'Remote'}.`,
    rawType: j.employment_type || '',
    tags: ['ATS Direct', company, ...(j.department ? [j.department] : [])],
  }));
}

async function readExistingFeed() {
  try {
    const raw = await fs.readFile(OUTPUT_PATH, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed.jobs) ? parsed.jobs : [];
  } catch {
    return [];
  }
}

async function main() {
  const existingJobs = await readExistingFeed();
  const bySignature = new Map();
  const cutoffMs = Date.now() - MAX_AGE_DAYS * 86400 * 1000;

  for (const job of existingJobs) {
    const ts = new Date(job.postedAt).getTime();
    if (!Number.isNaN(ts) && ts >= cutoffMs && job.signature) {
      bySignature.set(job.signature, job);
    }
  }

  const tasks = [
    { source: 'remotive', label: 'Remotive', fn: fetchRemotive },
    { source: 'arbeitnow', label: 'Arbeitnow', fn: fetchArbeitnow },
    { source: 'jobicy', label: 'Jobicy', fn: fetchJobicy },
    { source: 'hn', label: 'HN Who is Hiring', fn: fetchHackerNewsHiring },
    ...GREENHOUSE_BOARDS.map((b) => ({
      source: 'greenhouse',
      label: `${b.company} (Greenhouse)`,
      fn: () => fetchGreenhouseBoard(b),
    })),
    ...ASHBY_BOARDS.map((b) => ({
      source: 'ashby',
      label: `${b.company} (Ashby)`,
      fn: () => fetchAshbyBoard(b),
    })),
    ...WORKABLE_BOARDS.map((b) => ({
      source: 'workable',
      label: `${b.company} (Workable)`,
      fn: () => fetchWorkableBoard(b),
    })),
  ];

  const sourceStats = [];
  let totalAdded = 0;

  for (const task of tasks) {
    try {
      const candidates = await task.fn();
      const relevant = candidates.filter(isRelevant);
      let added = 0;
      for (const candidate of relevant) {
        const job = toJob(candidate);
        if (!bySignature.has(job.signature)) {
          bySignature.set(job.signature, job);
          added += 1;
          totalAdded += 1;
        }
      }
      sourceStats.push({
        source: task.source,
        label: task.label,
        fetched: candidates.length,
        relevant: relevant.length,
        added,
      });
      console.log(
        `[ok] ${task.label}: ${candidates.length} fetched, ${relevant.length} relevant, ${added} new`
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      sourceStats.push({
        source: task.source,
        label: task.label,
        fetched: 0,
        relevant: 0,
        added: 0,
        error: message,
      });
      console.warn(`[warn] ${task.label} failed: ${message}`);
    }
  }

  const mergedJobs = Array.from(bySignature.values())
    .sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime())
    .slice(0, MAX_JOBS);

  const payload = {
    updatedAt: new Date().toISOString(),
    totalJobs: mergedJobs.length,
    newThisRun: totalAdded,
    sources: sourceStats,
    jobs: mergedJobs,
  };

  await fs.mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await fs.writeFile(OUTPUT_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(`Saved ${mergedJobs.length} total jobs to ${OUTPUT_PATH} (${totalAdded} new).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
