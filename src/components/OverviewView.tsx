import { ArrowRight, Clock, RefreshCw, Plus, AlertCircle, Calendar } from 'lucide-react';
import type { Job, MasterProfile, NavView, CronRunLog } from '../types';
import { analyzeJobFit, relativeTime } from '../services/analyzer';

interface OverviewViewProps {
  jobs: Job[];
  profile: MasterProfile;
  lastLog?: CronRunLog;
  isFetching: boolean;
  onRunCron: () => void;
  onOpenJob: (job: Job) => void;
  onNavigate: (view: NavView) => void;
  onOpenQuickImport: () => void;
}

export function OverviewView({
  jobs,
  profile,
  lastLog,
  isFetching,
  onRunCron,
  onOpenJob,
  onNavigate,
  onOpenQuickImport,
}: OverviewViewProps) {
  const todayStr = new Date().toISOString().slice(0, 10);

  const analyzed = jobs.map((job) => ({
    job,
    analysis: analyzeJobFit(job, profile),
  }));

  const eligibleFresh = analyzed
    .filter(
      (x) =>
        x.job.eligibility !== 'US/EU Only' &&
        x.job.status === 'new' &&
        x.analysis.freshnessScore >= 85
    )
    .sort((a, b) => b.analysis.matchScore - a.analysis.matchScore);

  const topMatches = analyzed
    .filter((x) => x.job.eligibility !== 'US/EU Only' && x.job.status !== 'rejected')
    .sort((a, b) => b.analysis.matchScore - a.analysis.matchScore)
    .slice(0, 5);

  const appliedCount = jobs.filter((j) =>
    ['applied', 'screening', 'interview', 'offer'].includes(j.status)
  ).length;
  const interviewCount = jobs.filter((j) => j.status === 'interview' || j.status === 'offer').length;
  const contractEligibleCount = jobs.filter(
    (j) =>
      (j.workType === 'Contract' || j.workType === 'Freelance') &&
      j.eligibility !== 'US/EU Only'
  ).length;

  const overdueFollowUps = jobs.filter(
    (j) => j.followUpDate && j.followUpDate <= todayStr && j.status === 'applied'
  );

  const upcomingDeadlines = jobs
    .filter(
      (j) =>
        (j.interviewDate && j.interviewDate >= todayStr) ||
        (j.takeHomeDeadline && j.takeHomeDeadline >= todayStr)
    )
    .slice(0, 4);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Command Center</h1>
          <p className="page-subtitle">
            {profile.fullName} · Lagos, Nigeria (WAT / UTC+1) · Flutter, React Native &amp; Flask
          </p>
        </div>
        <div className="row-wrap">
          <button
            id="overview-import-btn"
            type="button"
            className="btn btn-secondary"
            onClick={onOpenQuickImport}
          >
            <Plus size={15} />
            Import Post
          </button>
          <button
            id="overview-scan-btn"
            type="button"
            className="btn btn-primary"
            onClick={onRunCron}
            disabled={isFetching}
          >
            <RefreshCw size={15} />
            {isFetching ? 'Scanning Boards...' : 'Scan Live Boards'}
          </button>
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Eligible Fresh Matches (&lt; 48h)</div>
          <div className="kpi-value">{eligibleFresh.length}</div>
          <div className="kpi-meta">{jobs.length} total tracked roles</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Contract / B2B Eligible</div>
          <div className="kpi-value">{contractEligibleCount}</div>
          <div className="kpi-meta">Filtered for Nigeria / Worldwide</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Active Applications</div>
          <div className="kpi-value">{appliedCount}</div>
          <div className="kpi-meta">
            {overdueFollowUps.length} follow-up {overdueFollowUps.length === 1 ? 'nudge' : 'nudges'} due
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Interviews &amp; Offers</div>
          <div className="kpi-value">{interviewCount}</div>
          <div className="kpi-meta">
            {appliedCount > 0 ? `${Math.round((interviewCount / appliedCount) * 100)}% conversion rate` : 'Send first tailored app'}
          </div>
        </div>
      </div>

      <div className="two-col">
        <div className="card">
          <div className="card-header">
            <h2>Top Matches for Your Stack</h2>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNavigate('jobs')}>
              View all jobs <ArrowRight size={13} />
            </button>
          </div>
          <div>
            {topMatches.map(({ job, analysis }) => (
              <div
                key={job.id}
                className="job-row"
                style={{ gridTemplateColumns: 'minmax(0, 1fr) auto auto' }}
                onClick={() => onOpenJob(job)}
              >
                <div>
                  <div className="job-title">{job.title}</div>
                  <div className="job-company-line">
                    <span>{job.company}</span>
                    <span>·</span>
                    <span>{job.eligibility}</span>
                    <span>·</span>
                    <span>{relativeTime(job.postedAt)}</span>
                  </div>
                </div>
                <span className={`badge ${job.workType === 'Contract' ? 'badge-amber' : 'badge-neutral'}`}>
                  {job.workType}
                </span>
                <span
                  className={`score-pill ${
                    analysis.matchScore >= 75
                      ? 'score-high'
                      : analysis.matchScore >= 50
                      ? 'score-mid'
                      : 'score-low'
                  }`}
                >
                  {analysis.matchScore}%
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="stack-md">
          <div className="card card-pad stack-sm">
            <div className="row-between">
              <h3>Follow-Up Cadence</h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNavigate('tracker')}>
                Open Tracker
              </button>
            </div>
            {overdueFollowUps.length === 0 ? (
              <p style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                You are caught up. Every applied role gets an automatic Day-5 follow-up reminder.
              </p>
            ) : (
              overdueFollowUps.map((job) => (
                <div
                  key={job.id}
                  className="callout amber"
                  style={{ cursor: 'pointer' }}
                  onClick={() => onOpenJob(job)}
                >
                  <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <strong>{job.company}</strong> — {job.title}
                    <div style={{ fontSize: 12, marginTop: 2 }}>
                      Applied {job.appliedAt ? relativeTime(job.appliedAt) : 'recently'} · Follow-up due ({job.followUpDate})
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="card card-pad stack-sm">
            <h3>Upcoming Interviews &amp; Deadlines</h3>
            {upcomingDeadlines.length === 0 ? (
              <p style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                No scheduled interviews or take-homes yet. Add dates inside any application card.
              </p>
            ) : (
              upcomingDeadlines.map((job) => (
                <div
                  key={job.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border)',
                    cursor: 'pointer',
                  }}
                  onClick={() => onOpenJob(job)}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13 }}>{job.company}</div>
                    <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{job.title}</div>
                  </div>
                  <div style={{ textAlign: 'right', fontSize: 11.5, whiteSpace: 'nowrap', flexShrink: 0 }} className="mono">
                    {job.takeHomeDeadline && (
                      <div style={{ color: 'var(--amber)' }}>
                        <Clock size={11} style={{ verticalAlign: 'middle' }} /> Task {job.takeHomeDeadline}
                      </div>
                    )}
                    {job.interviewDate && (
                      <div style={{ color: 'var(--blue)' }}>
                        <Calendar size={11} style={{ verticalAlign: 'middle' }} /> Int {job.interviewDate}
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="card card-pad stack-sm">
            <div className="row-between">
              <h3>Last Live Board Scan</h3>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNavigate('sources')}>
                Manage
              </button>
            </div>
            {lastLog ? (
              <div style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                <p>
                  Ran <strong>{relativeTime(lastLog.ranAt)}</strong> · Added{' '}
                  <strong>{lastLog.totalAdded}</strong> new · Skipped{' '}
                  <strong>{lastLog.duplicatesSkipped}</strong> duplicates.
                </p>
              </div>
            ) : (
              <p style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
                Showing starter leads right now. Click <strong>Scan Live Boards</strong> above to pull fresh listings from Remotive, Arbeitnow, Jobicy, and HN Who is Hiring.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
