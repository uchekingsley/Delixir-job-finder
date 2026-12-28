import { useEffect, useMemo, useState } from 'react';
import {
  X,
  ExternalLink,
  Printer,
  Copy,
  CheckCircle2,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  Job,
  JobStatus,
  MasterProfile,
  PrepQuestion,
  TailoredResumeSnapshot,
} from '../types';
import {
  analyzeJobFit,
  generateCoverNote,
  generateTailoredResume,
  relativeTime,
} from '../services/analyzer';
import { ResumeSheet } from './PrintableResume';

type Tab = 'overview' | 'gaps' | 'tailor' | 'cover' | 'tracker';

interface JobDetailModalProps {
  job: Job;
  profile: MasterProfile;
  prepQuestions: PrepQuestion[];
  existingSnapshot: TailoredResumeSnapshot | null;
  onClose: () => void;
  onUpdateJob: (updated: Job) => void;
  onSaveSnapshot: (snapshot: TailoredResumeSnapshot, linkToJob: boolean) => void;
  onPrintSnapshot: (snapshot: TailoredResumeSnapshot) => void;
  onDeleteJob: (jobId: string) => void;
  onToast: (msg: string) => void;
}

const STATUS_OPTIONS: { value: JobStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'saved', label: 'Saved' },
  { value: 'applied', label: 'Applied' },
  { value: 'screening', label: 'Screening' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' },
];

export function JobDetailModal({
  job,
  profile,
  prepQuestions,
  existingSnapshot,
  onClose,
  onUpdateJob,
  onSaveSnapshot,
  onPrintSnapshot,
  onDeleteJob,
  onToast,
}: JobDetailModalProps) {
  const [tab, setTab] = useState<Tab>('overview');
  const analysis = useMemo(() => analyzeJobFit(job, profile), [job, profile]);
  const [snapshot, setSnapshot] = useState<TailoredResumeSnapshot>(
    () => existingSnapshot ?? generateTailoredResume(job, profile)
  );
  const [coverNote, setCoverNote] = useState(() => generateCoverNote(job, profile));
  const [activityNote, setActivityNote] = useState('');

  useEffect(() => {
    setSnapshot(existingSnapshot ?? generateTailoredResume(job, profile));
    setCoverNote(generateCoverNote(job, profile));
  }, [job.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const matchedPrep = useMemo(() => {
    return prepQuestions.filter((q) => analysis.recommendedPrepStacks.includes(q.stack));
  }, [prepQuestions, analysis.recommendedPrepStacks]);

  const copyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onToast(`${label} copied`);
    } catch {
      onToast('Copy failed — select text manually');
    }
  };

  const handleStatusChange = (newStatus: JobStatus) => {
    const now = new Date().toISOString();
    const fiveDaysOut = new Date(Date.now() + 5 * 86400 * 1000).toISOString().slice(0, 10);
    const updated: Job = {
      ...job,
      status: newStatus,
      appliedAt: newStatus === 'applied' && !job.appliedAt ? now : job.appliedAt,
      followUpDate:
        newStatus === 'applied' && !job.followUpDate ? fiveDaysOut : job.followUpDate,
      activity: [
        {
          id: `act-${Date.now()}`,
          date: now,
          action: `Status moved to ${STATUS_OPTIONS.find((s) => s.value === newStatus)?.label}`,
          note: newStatus === 'applied' ? `Follow-up scheduled for ${fiveDaysOut}` : undefined,
        },
        ...job.activity,
      ],
    };
    onUpdateJob(updated);
    onToast(
      newStatus === 'applied'
        ? `Marked Applied · Day-5 follow-up set (${fiveDaysOut})`
        : `Updated to ${newStatus}`
    );
  };

  const handleLogActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activityNote.trim()) return;
    onUpdateJob({
      ...job,
      activity: [
        {
          id: `act-${Date.now()}`,
          date: new Date().toISOString(),
          action: 'Note logged',
          note: activityNote.trim(),
        },
        ...job.activity,
      ],
    });
    setActivityNote('');
    onToast('Activity logged');
  };

  const toggleExp = (id: string) => {
    const exists = snapshot.selectedExperienceIds.includes(id);
    setSnapshot({
      ...snapshot,
      selectedExperienceIds: exists
        ? snapshot.selectedExperienceIds.filter((x) => x !== id)
        : [...snapshot.selectedExperienceIds, id],
    });
  };

  const toggleProj = (id: string) => {
    const exists = snapshot.selectedProjectIds.includes(id);
    setSnapshot({
      ...snapshot,
      selectedProjectIds: exists
        ? snapshot.selectedProjectIds.filter((x) => x !== id)
        : [...snapshot.selectedProjectIds, id],
    });
  };

  const handleSaveTailor = () => {
    onSaveSnapshot({ ...snapshot, createdAt: new Date().toISOString() }, true);
    onToast('Tailored resume snapshot linked to this role');
  };

  const handlePrint = () => {
    onSaveSnapshot({ ...snapshot, createdAt: new Date().toISOString() }, true);
    onPrintSnapshot(snapshot);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${job.title} at ${job.company}`}
      onClick={onClose}
    >
      <div className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ minWidth: 0 }}>
            <div className="row-wrap" style={{ marginBottom: 4 }}>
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
              <span className={`badge ${job.workType === 'Contract' || job.workType === 'Freelance' ? 'badge-amber' : 'badge-neutral'}`}>
                {job.workType}
              </span>
              <span className={`badge ${job.eligibility === 'US/EU Only' ? 'badge-red' : 'badge-green'}`}>
                {job.eligibility}
              </span>
              <span className="badge badge-neutral">{analysis.freshnessLabel}</span>
            </div>
            <h2 style={{ fontSize: 19 }}>{job.title}</h2>
            <p className="page-subtitle" style={{ marginTop: 2 }}>
              <strong>{job.company}</strong> · {job.location} · {job.sourceLabel} · Posted{' '}
              {relativeTime(job.postedAt)}
              {job.salaryText ? ` · ${job.salaryText}` : ''}
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close drawer">
            <X size={20} />
          </button>
        </div>

        <div style={{ background: 'var(--bg-surface)', padding: '0 22px', borderBottom: '1px solid var(--border)' }}>
          <div className="tabs" style={{ borderBottom: 'none' }}>
            <button
              type="button"
              className={`tab-btn ${tab === 'overview' ? 'active' : ''}`}
              onClick={() => setTab('overview')}
            >
              Overview &amp; Apply
            </button>
            <button
              type="button"
              className={`tab-btn ${tab === 'gaps' ? 'active' : ''}`}
              onClick={() => setTab('gaps')}
            >
              Missing &amp; Gaps ({analysis.missingSkills.length})
            </button>
            <button
              id="tab-tailor"
              type="button"
              className={`tab-btn ${tab === 'tailor' ? 'active' : ''}`}
              onClick={() => setTab('tailor')}
            >
              <Sparkles size={13} />
              Tailor Resume (PDF)
            </button>
            <button
              type="button"
              className={`tab-btn ${tab === 'cover' ? 'active' : ''}`}
              onClick={() => setTab('cover')}
            >
              Cover Note
            </button>
            <button
              type="button"
              className={`tab-btn ${tab === 'tracker' ? 'active' : ''}`}
              onClick={() => setTab('tracker')}
            >
              Tracker &amp; Prep
            </button>
          </div>
        </div>

        <div className="modal-body">
          {tab === 'overview' && (
            <div className="stack-md">
              <div className={`callout ${job.eligibility === 'US/EU Only' ? 'red' : 'green'}`}>
                {job.eligibility === 'US/EU Only' ? <AlertTriangle size={16} /> : <CheckCircle2 size={16} />}
                <div>
                  <strong>Nigeria / Global Eligibility:</strong> {analysis.eligibilityVerdict}
                </div>
              </div>

              <div className="card card-pad stack-sm">
                <h3>Signals &amp; Flags</h3>
                <div className="row-wrap">
                  {analysis.signals.map((sig, i) => (
                    <span
                      key={i}
                      className={`badge ${
                        sig.tone === 'green' ? 'badge-green' : sig.tone === 'amber' ? 'badge-amber' : 'badge-red'
                      }`}
                    >
                      {sig.label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="card card-pad stack-sm">
                <h3>How to Apply</h3>
                <ol style={{ margin: '0 0 0 18px', padding: 0, color: 'var(--ink-secondary)' }}>
                  {analysis.howToApplySteps.map((step, i) => (
                    <li key={i} style={{ marginBottom: 6 }}>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>

              {job.requirements.length > 0 && (
                <div className="card card-pad stack-sm">
                  <h3>Key Requirements</h3>
                  <ul style={{ margin: '0 0 0 18px', padding: 0, color: 'var(--ink-secondary)' }}>
                    {job.requirements.map((req, i) => (
                      <li key={i} style={{ marginBottom: 4 }}>
                        {req}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="card card-pad stack-sm">
                <h3>Job Description</h3>
                <p style={{ color: 'var(--ink-secondary)', whiteSpace: 'pre-line', lineHeight: 1.6 }}>
                  {job.description}
                </p>
              </div>
            </div>
          )}

          {tab === 'gaps' && (
            <div className="stack-md">
              <div className="two-col-even">
                <div className="card card-pad stack-sm">
                  <h3>Matched Skills ({analysis.matchedSkills.length})</h3>
                  <div className="row-wrap">
                    {analysis.matchedSkills.length > 0 ? (
                      analysis.matchedSkills.map((s) => (
                        <span key={s} className="badge badge-green">
                          {s}
                        </span>
                      ))
                    ) : (
                      <span style={{ color: 'var(--ink-tertiary)', fontSize: 13 }}>
                        No exact keyword overlap detected yet — check full post.
                      </span>
                    )}
                  </div>
                </div>

                <div className="card card-pad stack-sm">
                  <h3>Missing From Your Resume ({analysis.missingSkills.length})</h3>
                  <div className="row-wrap">
                    {analysis.missingSkills.length > 0 ? (
                      analysis.missingSkills.map((s) => (
                        <span key={s} className="badge badge-red">
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="badge badge-green">No major keyword gaps found!</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="card card-pad stack-sm">
                <h3>How to Make Your Resume Stronger for This Role</h3>
                {analysis.improvementTips.map((tip, i) => (
                  <div key={i} className="callout">
                    <Sparkles size={15} style={{ flexShrink: 0, marginTop: 2, color: 'var(--accent)' }} />
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'tailor' && (
            <div className="stack-md">
              <div className="callout green">
                <ShieldCheck size={17} style={{ flexShrink: 0, marginTop: 1 }} />
                <div>
                  <strong>Truthfulness Guardrail Active:</strong> This tailored version only selects,
                  reorders, and reframes your verified experience and projects from your master PDF (
                  {snapshot.verifiedSources.join(', ')}). It never invents fake roles or unverified skills.
                </div>
              </div>

              <div className="two-col-even">
                <div className="field">
                  <label htmlFor="tailor-headline">Tailored Headline</label>
                  <input
                    id="tailor-headline"
                    className="input"
                    value={snapshot.headline}
                    onChange={(e) => setSnapshot({ ...snapshot, headline: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="tailor-label">Version Label (saved in tracker)</label>
                  <input
                    id="tailor-label"
                    className="input"
                    value={snapshot.label}
                    onChange={(e) => setSnapshot({ ...snapshot, label: e.target.value })}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="tailor-summary">Tailored Summary</label>
                <textarea
                  id="tailor-summary"
                  className="textarea"
                  value={snapshot.summary}
                  onChange={(e) => setSnapshot({ ...snapshot, summary: e.target.value })}
                />
              </div>

              <div className="two-col-even">
                <div className="card card-pad stack-sm">
                  <h3>Include Experience</h3>
                  {profile.experiences.map((exp) => (
                    <label
                      key={exp.id}
                      style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, cursor: 'pointer' }}
                    >
                      <input
                        type="checkbox"
                        checked={snapshot.selectedExperienceIds.includes(exp.id)}
                        onChange={() => toggleExp(exp.id)}
                      />
                      <span>
                        <strong>{exp.company}</strong> — {exp.role}
                      </span>
                    </label>
                  ))}
                </div>

                <div className="card card-pad stack-sm">
                  <h3>Include Projects</h3>
                  {profile.projects.map((proj) => (
                    <label
                      key={proj.id}
                      style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 13, cursor: 'pointer' }}
                    >
                      <input
                        type="checkbox"
                        checked={snapshot.selectedProjectIds.includes(proj.id)}
                        onChange={() => toggleProj(proj.id)}
                      />
                      <span>
                        <strong>{proj.name}</strong> ({proj.stack.split('·')[0].trim()})
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="row-between">
                <h3>ATS-Safe Live Preview</h3>
                <div className="row-wrap">
                  <button type="button" className="btn btn-secondary btn-sm" onClick={handleSaveTailor}>
                    Save Snapshot
                  </button>
                  <button id="export-pdf-btn" type="button" className="btn btn-primary btn-sm" onClick={handlePrint}>
                    <Printer size={13} />
                    Export ATS PDF
                  </button>
                </div>
              </div>

              <ResumeSheet profile={profile} snapshot={snapshot} />
            </div>
          )}

          {tab === 'cover' && (
            <div className="stack-md">
              <div className="row-between">
                <p style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                  Role-specific short outreach / cover note using your real shipped work.
                </p>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => copyText(coverNote, 'Cover note')}
                >
                  <Copy size={13} />
                  Copy Note
                </button>
              </div>
              <textarea
                className="textarea"
                style={{ minHeight: 280, fontFamily: 'var(--font-sans)' }}
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
              />
            </div>
          )}

          {tab === 'tracker' && (
            <div className="stack-md">
              <div className="two-col-even">
                <div className="field">
                  <label htmlFor="trk-followup">Follow-up Date</label>
                  <input
                    id="trk-followup"
                    type="date"
                    className="input"
                    value={job.followUpDate ?? ''}
                    onChange={(e) => onUpdateJob({ ...job, followUpDate: e.target.value || undefined })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="trk-takehome">Take-home Assessment Deadline</label>
                  <input
                    id="trk-takehome"
                    type="date"
                    className="input"
                    value={job.takeHomeDeadline ?? ''}
                    onChange={(e) => onUpdateJob({ ...job, takeHomeDeadline: e.target.value || undefined })}
                  />
                </div>
              </div>

              <div className="two-col-even">
                <div className="field">
                  <label htmlFor="trk-interview-date">Interview Date</label>
                  <input
                    id="trk-interview-date"
                    type="date"
                    className="input"
                    value={job.interviewDate ?? ''}
                    onChange={(e) => onUpdateJob({ ...job, interviewDate: e.target.value || undefined })}
                  />
                </div>
                <div className="field">
                  <label>Resume Version Sent</label>
                  <input
                    className="input"
                    placeholder="Saved automatically when you tailor"
                    value={job.resumeVariantLabel ?? ''}
                    onChange={(e) => onUpdateJob({ ...job, resumeVariantLabel: e.target.value })}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="trk-notes">Interview / Prep Notes</label>
                <textarea
                  id="trk-notes"
                  className="textarea"
                  placeholder="Write talking points, interviewer names, technical follow-ups..."
                  value={job.interviewNotes ?? ''}
                  onChange={(e) => onUpdateJob({ ...job, interviewNotes: e.target.value })}
                />
              </div>

              <div className="card card-pad stack-sm">
                <h3>Matched Technical Interview Prep</h3>
                {matchedPrep.map((pq) => (
                  <div
                    key={pq.id}
                    style={{ padding: '8px 10px', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}
                  >
                    <div className="row-wrap" style={{ marginBottom: 4 }}>
                      <span className="badge badge-blue">{pq.stack}</span>
                      <strong style={{ fontSize: 13 }}>{pq.question}</strong>
                    </div>
                    <p style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>{pq.talkingPoints}</p>
                  </div>
                ))}
              </div>

              <div className="card card-pad stack-sm">
                <h3>Activity Timeline</h3>
                <form onSubmit={handleLogActivity} className="row-wrap">
                  <input
                    className="input"
                    style={{ flex: 1 }}
                    placeholder="Log what you did (e.g. Sent LinkedIn DM to hiring manager)..."
                    value={activityNote}
                    onChange={(e) => setActivityNote(e.target.value)}
                  />
                  <button type="submit" className="btn btn-secondary">
                    Log
                  </button>
                </form>
                <div className="stack-sm" style={{ marginTop: 6 }}>
                  {job.activity.map((entry) => (
                    <div
                      key={entry.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 10,
                        fontSize: 12.5,
                        paddingBottom: 6,
                        borderBottom: '1px solid var(--border)',
                      }}
                    >
                      <div>
                        <strong>{entry.action}</strong>
                        {entry.note && <div style={{ color: 'var(--ink-secondary)' }}>{entry.note}</div>}
                      </div>
                      <span className="mono" style={{ color: 'var(--ink-tertiary)', fontSize: 11.5, whiteSpace: 'nowrap' }}>
                        {relativeTime(entry.date)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <div className="row-wrap">
            <select
              id="drawer-status-select"
              aria-label="Application status"
              className="select"
              style={{ width: 150, height: 34 }}
              value={job.status}
              onChange={(e) => handleStatusChange(e.target.value as JobStatus)}
            >
              {STATUS_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  Status: {opt.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => {
                onDeleteJob(job.id);
                onClose();
              }}
              title="Remove job"
            >
              <Trash2 size={13} />
              Delete
            </button>
          </div>

          <div className="row-wrap">
            <button type="button" className="btn btn-secondary" onClick={handlePrint}>
              <Printer size={14} />
              Export PDF
            </button>
            <a href={job.url} target="_blank" rel="noreferrer" className="btn btn-primary">
              Apply Now <ExternalLink size={14} />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
