import { useMemo, useState } from 'react';
import type { Job, JobStatus } from '../types';
import { relativeTime } from '../services/analyzer';

interface TrackerViewProps {
  jobs: Job[];
  onOpenJob: (job: Job) => void;
  onUpdateStatus: (jobId: string, status: JobStatus) => void;
}

const COLUMNS: { id: JobStatus; label: string }[] = [
  { id: 'saved', label: 'Saved' },
  { id: 'applied', label: 'Applied' },
  { id: 'screening', label: 'Screening' },
  { id: 'interview', label: 'Interview' },
  { id: 'offer', label: 'Offer' },
  { id: 'rejected', label: 'Rejected' },
];

export function TrackerView({ jobs, onOpenJob, onUpdateStatus }: TrackerViewProps) {
  const [mode, setMode] = useState<'board' | 'table' | 'analytics'>('board');
  const todayStr = new Date().toISOString().slice(0, 10);

  const pipelineJobs = useMemo(
    () => jobs.filter((j) => j.status !== 'new'),
    [jobs]
  );

  const analytics = useMemo(() => {
    const submitted = pipelineJobs.filter((j) =>
      ['applied', 'screening', 'interview', 'offer', 'rejected'].includes(j.status)
    );
    const positive = (j: Job) => ['screening', 'interview', 'offer'].includes(j.status);

    const bySource = new Map<string, { total: number; replies: number }>();
    const byType = new Map<string, { total: number; replies: number }>();

    for (const j of submitted) {
      const s = bySource.get(j.sourceLabel) ?? { total: 0, replies: 0 };
      s.total += 1;
      if (positive(j)) s.replies += 1;
      bySource.set(j.sourceLabel, s);

      const t = byType.get(j.workType) ?? { total: 0, replies: 0 };
      t.total += 1;
      if (positive(j)) t.replies += 1;
      byType.set(j.workType, t);
    }

    return {
      totalSubmitted: submitted.length,
      totalReplies: submitted.filter(positive).length,
      bySource: Array.from(bySource.entries()),
      byType: Array.from(byType.entries()),
    };
  }, [pipelineJobs]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Application Tracker &amp; Analytics</h1>
          <p className="page-subtitle">
            {pipelineJobs.length} roles in your live pipeline · Track follow-ups, resume versions &amp; response rates.
          </p>
        </div>

        <div className="segmented" role="tablist">
          <button type="button" className={mode === 'board' ? 'active' : ''} onClick={() => setMode('board')}>
            Board
          </button>
          <button type="button" className={mode === 'table' ? 'active' : ''} onClick={() => setMode('table')}>
            Table
          </button>
          <button type="button" className={mode === 'analytics' ? 'active' : ''} onClick={() => setMode('analytics')}>
            Analytics
          </button>
        </div>
      </div>

      {mode === 'board' && (
        <div className="kanban-board">
          {COLUMNS.map((col) => {
            const colJobs = pipelineJobs.filter((j) => j.status === col.id);
            return (
              <div key={col.id} className="kanban-col">
                <div className="kanban-col-head">
                  <span>{col.label}</span>
                  <span className="nav-count">{colJobs.length}</span>
                </div>
                {colJobs.length === 0 ? (
                  <div style={{ fontSize: 12, color: 'var(--ink-tertiary)', padding: '6px 4px' }}>
                    Empty
                  </div>
                ) : (
                  colJobs.map((job) => {
                    const isOverdue = job.followUpDate && job.followUpDate <= todayStr && job.status === 'applied';
                    return (
                      <div key={job.id} className="kanban-card" onClick={() => onOpenJob(job)}>
                        <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2 }}>{job.company}</div>
                        <div style={{ fontSize: 12, color: 'var(--ink-secondary)', marginBottom: 8 }}>
                          {job.title}
                        </div>
                        <div className="row-wrap" style={{ marginBottom: 6 }}>
                          <span className={`badge ${job.workType === 'Contract' ? 'badge-amber' : 'badge-neutral'}`}>
                            {job.workType}
                          </span>
                          {isOverdue && <span className="badge badge-red">Follow-up due</span>}
                          {job.interviewDate && <span className="badge badge-blue">Int {job.interviewDate}</span>}
                        </div>
                        <div onClick={(e) => e.stopPropagation()}>
                          <select
                            className="select"
                            style={{ height: 28, fontSize: 11.5, padding: '2px 6px' }}
                            value={job.status}
                            aria-label={`Move ${job.company} status`}
                            onChange={(e) => onUpdateStatus(job.id, e.target.value as JobStatus)}
                          >
                            {COLUMNS.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>
      )}

      {mode === 'table' && (
        <div className="card table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Company &amp; Role</th>
                <th>Type</th>
                <th>Status</th>
                <th>Applied</th>
                <th>Follow-Up</th>
                <th>Resume Version</th>
              </tr>
            </thead>
            <tbody>
              {pipelineJobs.map((job) => {
                const isOverdue = job.followUpDate && job.followUpDate <= todayStr && job.status === 'applied';
                return (
                  <tr key={job.id} style={{ cursor: 'pointer' }} onClick={() => onOpenJob(job)}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{job.company}</div>
                      <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{job.title}</div>
                    </td>
                    <td>
                      <span className="badge badge-neutral">{job.workType}</span>
                    </td>
                    <td>
                      <span className="badge badge-blue" style={{ textTransform: 'capitalize' }}>
                        {job.status}
                      </span>
                    </td>
                    <td className="mono" style={{ fontSize: 12 }}>
                      {job.appliedAt ? relativeTime(job.appliedAt) : '—'}
                    </td>
                    <td>
                      {job.followUpDate ? (
                        <span className={`badge ${isOverdue ? 'badge-red' : 'badge-neutral'}`}>
                          {job.followUpDate}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                      {job.resumeVariantLabel || 'Not tailored yet'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {mode === 'analytics' && (
        <div className="stack-md">
          <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            <div className="kpi-card">
              <div className="kpi-label">Applications Submitted</div>
              <div className="kpi-value">{analytics.totalSubmitted}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Positive Responses</div>
              <div className="kpi-value">{analytics.totalReplies}</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-label">Response Rate</div>
              <div className="kpi-value">
                {analytics.totalSubmitted > 0
                  ? `${Math.round((analytics.totalReplies / analytics.totalSubmitted) * 100)}%`
                  : '0%'}
              </div>
            </div>
          </div>

          <div className="two-col-even">
            <div className="card card-pad stack-md">
              <h3>Conversion by Source</h3>
              {analytics.bySource.length === 0 ? (
                <p style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                  Apply to roles to start measuring which job boards respond best.
                </p>
              ) : (
                analytics.bySource.map(([src, stats]) => {
                  const pct = stats.total > 0 ? Math.round((stats.replies / stats.total) * 100) : 0;
                  return (
                    <div key={src} className="stack-sm" style={{ gap: 4 }}>
                      <div className="row-between" style={{ fontSize: 13 }}>
                        <strong>{src}</strong>
                        <span className="mono">
                          {stats.replies}/{stats.total} ({pct}%)
                        </span>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${Math.max(6, pct)}%` }} />
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="card card-pad stack-md">
              <h3>Conversion by Role Type</h3>
              {analytics.byType.length === 0 ? (
                <p style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                  Compare Contract vs. Full-Time callback rates as your pipeline grows.
                </p>
              ) : (
                analytics.byType.map(([type, stats]) => {
                  const pct = stats.total > 0 ? Math.round((stats.replies / stats.total) * 100) : 0;
                  return (
                    <div key={type} className="stack-sm" style={{ gap: 4 }}>
                      <div className="row-between" style={{ fontSize: 13 }}>
                        <strong>{type}</strong>
                        <span className="mono">
                          {stats.replies}/{stats.total} ({pct}%)
                        </span>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill blue" style={{ width: `${Math.max(6, pct)}%` }} />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
