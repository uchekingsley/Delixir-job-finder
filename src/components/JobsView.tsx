import { useMemo, useState } from 'react';
import { Search, RefreshCw, Plus, ExternalLink } from 'lucide-react';
import type { EligibilityTag, Job, MasterProfile, WorkType } from '../types';
import { analyzeJobFit, relativeTime } from '../services/analyzer';

interface JobsViewProps {
  jobs: Job[];
  profile: MasterProfile;
  isFetching: boolean;
  onRunCron: () => void;
  onOpenJob: (job: Job) => void;
  onOpenQuickImport: () => void;
}

export function JobsView({
  jobs,
  profile,
  isFetching,
  onRunCron,
  onOpenJob,
  onOpenQuickImport,
}: JobsViewProps) {
  const [search, setSearch] = useState('');
  const [eligibility, setEligibility] = useState<'ALL' | 'ELIGIBLE_ONLY' | EligibilityTag>('ALL');
  const [workType, setWorkType] = useState<'ALL' | WorkType>('ALL');
  const [freshness, setFreshness] = useState<'ALL' | '48h' | '7d'>('ALL');
  const [source, setSource] = useState<'ALL' | string>('ALL');
  const [sortBy, setSortBy] = useState<'match' | 'newest'>('match');

  const analyzed = useMemo(() => {
    return jobs.map((job) => ({ job, analysis: analyzeJobFit(job, profile) }));
  }, [jobs, profile]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return analyzed
      .filter(({ job, analysis }) => {
        if (q) {
          const hay = `${job.title} ${job.company} ${job.location} ${job.tags.join(' ')} ${job.description}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        if (eligibility === 'ELIGIBLE_ONLY' && job.eligibility === 'US/EU Only') return false;
        if (eligibility !== 'ALL' && eligibility !== 'ELIGIBLE_ONLY' && job.eligibility !== eligibility) return false;
        if (workType !== 'ALL' && job.workType !== workType) return false;
        if (freshness === '48h' && analysis.freshnessScore < 85) return false;
        if (freshness === '7d' && analysis.freshnessScore < 60) return false;
        if (source !== 'ALL' && job.source !== source) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return new Date(b.job.postedAt).getTime() - new Date(a.job.postedAt).getTime();
        }
        return b.analysis.matchScore - a.analysis.matchScore;
      });
  }, [analyzed, search, eligibility, workType, freshness, source, sortBy]);

  const eligibilityTone = (tag: EligibilityTag) => {
    if (tag === 'Worldwide' || tag === 'WAT-Friendly' || tag === 'Lagos Local') return 'badge-green';
    if (tag === 'Africa / EMEA') return 'badge-blue';
    if (tag === 'US/EU Only') return 'badge-red';
    return 'badge-neutral';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Jobs &amp; Leads Feed</h1>
          <p className="page-subtitle">
            {filtered.length} of {jobs.length} roles shown · Deduplicated by company &amp; normalized title.
          </p>
        </div>
        <div className="row-wrap">
          <button type="button" className="btn btn-secondary" onClick={onOpenQuickImport}>
            <Plus size={15} />
            Paste Post
          </button>
          <button type="button" className="btn btn-primary" onClick={onRunCron} disabled={isFetching}>
            <RefreshCw size={15} />
            {isFetching ? 'Scanning...' : 'Scan Live Boards'}
          </button>
        </div>
      </div>

      <div className="filter-bar">
        <div className="filter-search">
          <Search size={15} />
          <input
            id="jobs-search-input"
            className="input"
            placeholder="Search Flutter, React Native, Flask, company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          id="filter-eligibility"
          aria-label="Filter by eligibility"
          className="select filter-select"
          value={eligibility}
          onChange={(e) => setEligibility(e.target.value as typeof eligibility)}
        >
          <option value="ALL">All locations</option>
          <option value="ELIGIBLE_ONLY">Hide US/EU Only</option>
          <option value="Worldwide">Worldwide</option>
          <option value="WAT-Friendly">WAT-Friendly</option>
          <option value="Lagos Local">Lagos Local</option>
          <option value="Africa / EMEA">Africa / EMEA</option>
          <option value="US/EU Only">US/EU Only</option>
        </select>

        <select
          id="filter-worktype"
          aria-label="Filter by work type"
          className="select filter-select"
          value={workType}
          onChange={(e) => setWorkType(e.target.value as typeof workType)}
        >
          <option value="ALL">All role types</option>
          <option value="Contract">Contract</option>
          <option value="Freelance">Freelance</option>
          <option value="Full-Time">Full-Time</option>
          <option value="Part-Time">Part-Time</option>
        </select>

        <select
          aria-label="Filter by freshness"
          className="select filter-select"
          value={freshness}
          onChange={(e) => setFreshness(e.target.value as typeof freshness)}
        >
          <option value="ALL">Any freshness</option>
          <option value="48h">Fresh (&lt; 48h)</option>
          <option value="7d">Last 7 days</option>
        </select>

        <select
          aria-label="Filter by source"
          className="select filter-select"
          value={source}
          onChange={(e) => setSource(e.target.value)}
        >
          <option value="ALL">All sources</option>
          <option value="greenhouse">Greenhouse ATS (Moniepoint, Stripe, Wise...)</option>
          <option value="ashby">Ashby ATS (LemFi, Taptap Send...)</option>
          <option value="workable">Workable ATS (FairMoney, Kuda, Paystack...)</option>
          <option value="remotive">Remotive</option>
          <option value="arbeitnow">Arbeitnow</option>
          <option value="jobicy">Jobicy</option>
          <option value="hn">HN Who is Hiring</option>
          <option value="manual">Imported Posts</option>
          <option value="starter">Starter Leads</option>
        </select>

        <select
          aria-label="Sort jobs"
          className="select filter-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
        >
          <option value="match">Sort: Best match</option>
          <option value="newest">Sort: Newest</option>
        </select>
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <div className="empty-state">
            <h3>No roles match your filters</h3>
            <p>Try widening your eligibility/freshness filters, or scan live boards for fresh openings.</p>
          </div>
        ) : (
          filtered.map(({ job, analysis }) => (
            <div key={job.id} className="job-row" onClick={() => onOpenJob(job)}>
              <div>
                <div className="job-title">{job.title}</div>
                <div className="job-company-line">
                  <strong style={{ color: 'var(--ink-primary)', fontWeight: 500 }}>{job.company}</strong>
                  <span>·</span>
                  <span>{job.sourceLabel}</span>
                  <span>·</span>
                  <span>{relativeTime(job.postedAt)}</span>
                  {job.salaryText && (
                    <>
                      <span>·</span>
                      <span className="mono">{job.salaryText}</span>
                    </>
                  )}
                  {job.duplicateCount && job.duplicateCount > 0 ? (
                    <span className="badge badge-neutral">+{job.duplicateCount} dup merged</span>
                  ) : null}
                </div>
              </div>

              <div className="job-row-meta">
                <span className={`badge ${eligibilityTone(job.eligibility)}`}>{job.eligibility}</span>
              </div>

              <div className="job-row-meta row-wrap">
                <span className={`badge ${job.workType === 'Contract' || job.workType === 'Freelance' ? 'badge-amber' : 'badge-neutral'}`}>
                  {job.workType}
                </span>
                {analysis.freshnessScore >= 85 && (
                  <span className="badge badge-green">{analysis.freshnessLabel}</span>
                )}
              </div>

              <div className="job-row-meta">
                <span
                  className={`score-pill ${
                    analysis.matchScore >= 75
                      ? 'score-high'
                      : analysis.matchScore >= 50
                      ? 'score-mid'
                      : 'score-low'
                  }`}
                >
                  {analysis.matchScore}% match
                </span>
              </div>

              <div className="row-wrap" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onOpenJob(job)}
                >
                  Tailor
                </button>
                <a
                  href={job.url}
                  target="_blank"
                  rel="noreferrer"
                  className="icon-btn"
                  title="Open original posting"
                  aria-label={`Open ${job.title} at ${job.company}`}
                >
                  <ExternalLink size={14} />
                </a>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
