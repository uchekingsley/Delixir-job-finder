import type { CronRunLog, CronSettings, Job, SourceId } from '../types';
import {
  classifyEligibility,
  detectWorkType,
  normalizeSignature,
  stripHtml,
} from './analyzer';

const RELEVANCE_REGEX =
  /\b(flutter|dart|react native|expo|mobile engineer|mobile developer|ios.*android|android.*ios|flask|full[- ]?stack|python.*developer|next\.js|typescript.*developer)\b/i;

const EXCLUDE_REGEX = /\b(account executive|sales manager|recruiter|designer only|copywriter|customer support)\b/i;

interface RawCandidate {
  title: string;
  company: string;
  location: string;
  url: string;
  source: SourceId;
  sourceLabel: string;
  postedAt: string;
  description: string;
  salaryText?: string;
  rawType?: string;
  tags?: string[];
}

function isRelevant(c: RawCandidate): boolean {
  const hay = `${c.title} ${c.tags?.join(' ') ?? ''}`;
  if (EXCLUDE_REGEX.test(c.title)) return false;
  return RELEVANCE_REGEX.test(hay) || /\b(flutter|react native|expo|flask)\b/i.test(c.description);
}

function toJob(c: RawCandidate): Job {
  const cleanDesc = stripHtml(c.description).slice(0, 2200);
  const eligibility = classifyEligibility(c.location, cleanDesc);
  const workType = detectWorkType(c.title, cleanDesc, c.rawType);
  return {
    id: `${c.source}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    signature: normalizeSignature(c.company, c.title),
    title: c.title.trim(),
    company: c.company.trim(),
    location: c.location.trim() || 'Remote',
    url: c.url,
    source: c.source,
    sourceLabel: c.sourceLabel,
    workType,
    eligibility,
    salaryText: c.salaryText || undefined,
    postedAt: c.postedAt || new Date().toISOString(),
    description: cleanDesc,
    requirements: (c.tags ?? []).slice(0, 8),
    tags: Array.from(new Set([workType, ...(c.tags ?? []).slice(0, 4)])),
    applyInstructions: `Open the original listing on ${c.sourceLabel} to submit your application.`,
    status: 'new',
    activity: [
      {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        date: new Date().toISOString(),
        action: `Discovered via ${c.sourceLabel}`,
      },
    ],
  };
}

async function fetchWithTimeout(url: string, timeoutMs = 9000): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(id);
  }
}

async function fetchRemotive(): Promise<RawCandidate[]> {
  const res = await fetchWithTimeout('https://remotive.com/api/remote-jobs?category=software-dev&limit=60');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as {
    jobs?: Array<{
      title: string;
      company_name: string;
      candidate_required_location?: string;
      url: string;
      publication_date?: string;
      description?: string;
      salary?: string;
      job_type?: string;
      tags?: string[];
    }>;
  };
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

async function fetchArbeitnow(): Promise<RawCandidate[]> {
  const res = await fetchWithTimeout('https://www.arbeitnow.com/api/job-board-api');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as {
    data?: Array<{
      title: string;
      company_name: string;
      location?: string;
      remote?: boolean;
      url: string;
      created_at?: number;
      description?: string;
      job_types?: string[];
      tags?: string[];
    }>;
  };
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

async function fetchJobicy(): Promise<RawCandidate[]> {
  const res = await fetchWithTimeout('https://jobicy.com/api/v2/remote-jobs?count=50&tag=engineering');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as {
    jobs?: Array<{
      jobTitle: string;
      companyName: string;
      jobGeo?: string;
      url: string;
      pubDate?: string;
      jobDescription?: string;
      jobType?: string[];
      jobIndustry?: string[];
    }>;
  };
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

async function fetchHackerNewsHiring(): Promise<RawCandidate[]> {
  // Find latest "Ask HN: Who is hiring?" story
  const storyRes = await fetchWithTimeout(
    'https://hn.algolia.com/api/v1/search_by_date?query=Ask%20HN%20Who%20is%20hiring&tags=story&hitsPerPage=3'
  );
  if (!storyRes.ok) throw new Error(`HTTP ${storyRes.status}`);
  const storyData = (await storyRes.json()) as {
    hits?: Array<{ objectID: string; title: string }>;
  };
  const story = storyData.hits?.find((h) => /who is hiring/i.test(h.title));
  if (!story) return [];

  const commentsRes = await fetchWithTimeout(
    `https://hn.algolia.com/api/v1/search?tags=comment,story_${story.objectID}&query=flutter%20OR%20%22react%20native%22%20OR%20flask&hitsPerPage=25`
  );
  if (!commentsRes.ok) throw new Error(`HTTP ${commentsRes.status}`);
  const commentsData = (await commentsRes.json()) as {
    hits?: Array<{ objectID: string; comment_text?: string; created_at?: string }>;
  };

  return (commentsData.hits ?? [])
    .filter((c) => c.comment_text)
    .map((c) => {
      const text = stripHtml(c.comment_text || '');
      const parts = text.split('|').map((p) => p.trim());
      const company = parts[0]?.slice(0, 48) || 'HN Startup';
      const title = parts[1]?.slice(0, 68) || 'Mobile / Full-Stack Engineer';
      const location = parts.find((p) => /(remote|lagos|worldwide|emea|europe|us|contract)/i.test(p)) || 'Remote / See post';
      return {
        title,
        company,
        location,
        url: `https://news.ycombinator.com/item?id=${c.objectID}`,
        source: 'hn' as SourceId,
        sourceLabel: 'HN Who is Hiring',
        postedAt: c.created_at || new Date().toISOString(),
        description: text,
        tags: ['Startup', 'Direct Founder/Eng'],
      };
    });
}

export async function fetchPreScrapedFeed(): Promise<{
  updatedAt?: string;
  jobs: Job[];
}> {
  try {
    const feedUrl = `${import.meta.env.BASE_URL}jobs-feed.json`;
    const res = await fetchWithTimeout(feedUrl, 5000);
    if (!res.ok) return { jobs: [] };
    const data = (await res.json()) as { updatedAt?: string; jobs?: Job[] };
    return {
      updatedAt: data.updatedAt,
      jobs: Array.isArray(data.jobs) ? data.jobs : [],
    };
  } catch {
    return { jobs: [] };
  }
}

export async function runJobDiscoveryCron(
  existingJobs: Job[],
  settings: CronSettings,
  trigger: 'manual' | 'scheduled'
): Promise<{ newJobs: Job[]; log: CronRunLog; duplicateHits: Record<string, number> }> {
  const existingSignatures = new Set(existingJobs.map((j) => j.signature));
  const duplicateHits: Record<string, number> = {};
  const newJobs: Job[] = [];
  const sourceLogs: CronRunLog['sources'] = [];
  let duplicatesSkipped = 0;

  // First pull CORS-free pre-scraped listings committed by GitHub Actions
  const feed = await fetchPreScrapedFeed();
  if (feed.jobs.length > 0) {
    let addedFromFeed = 0;
    for (const job of feed.jobs) {
      if (existingSignatures.has(job.signature)) {
        duplicatesSkipped += 1;
        duplicateHits[job.signature] = (duplicateHits[job.signature] ?? 0) + 1;
        continue;
      }
      existingSignatures.add(job.signature);
      newJobs.push(job);
      addedFromFeed += 1;
    }
    sourceLogs.push({
      source: 'starter',
      label: 'GitHub Cron Feed',
      fetched: feed.jobs.length,
      relevant: feed.jobs.length,
      added: addedFromFeed,
    });
  }

  const tasks: Array<{
    id: 'remotive' | 'arbeitnow' | 'jobicy' | 'hn';
    label: string;
    fn: () => Promise<RawCandidate[]>;
  }> = [
    { id: 'remotive', label: 'Remotive', fn: fetchRemotive },
    { id: 'arbeitnow', label: 'Arbeitnow', fn: fetchArbeitnow },
    { id: 'jobicy', label: 'Jobicy', fn: fetchJobicy },
    { id: 'hn', label: 'HN Who is Hiring', fn: fetchHackerNewsHiring },
  ];

  await Promise.all(
    tasks
      .filter((t) => settings.enabledSources[t.id])
      .map(async (t) => {
        try {
          const candidates = await t.fn();
          const relevant = candidates.filter(isRelevant);
          let added = 0;
          for (const c of relevant) {
            const job = toJob(c);
            if (existingSignatures.has(job.signature)) {
              duplicatesSkipped += 1;
              duplicateHits[job.signature] = (duplicateHits[job.signature] ?? 0) + 1;
              continue;
            }
            existingSignatures.add(job.signature);
            newJobs.push(job);
            added += 1;
          }
          sourceLogs.push({
            source: t.id,
            label: t.label,
            fetched: candidates.length,
            relevant: relevant.length,
            added,
          });
        } catch (err) {
          sourceLogs.push({
            source: t.id,
            label: t.label,
            fetched: 0,
            relevant: 0,
            added: 0,
            error: err instanceof Error ? err.message : 'Network/CORS error',
          });
        }
      })
  );

  const log: CronRunLog = {
    id: `run-${Date.now()}`,
    ranAt: new Date().toISOString(),
    trigger,
    totalAdded: newJobs.length,
    duplicatesSkipped,
    sources: sourceLogs,
  };

  return { newJobs, log, duplicateHits };
}
