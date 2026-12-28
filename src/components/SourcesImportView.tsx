import { ExternalLink, RefreshCw, Download, Upload, Plus } from 'lucide-react';
import type { AppState, CronRunLog, CronSettings, MasterProfile } from '../types';
import { relativeTime } from '../services/analyzer';

interface SourcesImportViewProps {
  cronSettings: CronSettings;
  cronLogs: CronRunLog[];
  profile: MasterProfile;
  isFetching: boolean;
  fullState: AppState;
  onUpdateCron: (settings: CronSettings) => void;
  onRunCron: () => void;
  onOpenQuickImport: () => void;
  onImportBackup: (state: AppState) => void;
  onToast: (msg: string) => void;
}

const SOCIAL_SEARCH_LINKS = [
  {
    platform: 'LinkedIn Jobs',
    title: 'Flutter / React Native Remote Contract (Worldwide / EMEA)',
    url: 'https://www.linkedin.com/jobs/search/?keywords=(flutter%20OR%20%22react%20native%22)%20contract%20remote&f_WT=2',
  },
  {
    platform: 'LinkedIn Posts',
    title: '"Hiring Flutter" OR "React Native" Lagos / Remote',
    url: 'https://www.linkedin.com/search/results/content/?keywords=(hiring%20flutter%20OR%20%22react%20native%22)%20(lagos%20OR%20remote%20OR%20contract)',
  },
  {
    platform: 'X (Twitter)',
    title: 'Recent tweets hiring Flutter / Expo / Flask devs',
    url: 'https://x.com/search?q=(%22hiring%22%20OR%20%22looking%20for%22)%20(%22flutter%22%20OR%20%22react%20native%22%20OR%20%22flask%22)%20(remote%20OR%20contract)&f=live',
  },
  {
    platform: 'Instagram (via Google)',
    title: 'Public Instagram hiring posts for mobile developers',
    url: 'https://www.google.com/search?q=site:instagram.com+(%22hiring%22+OR+%22we+are+hiring%22)+(%22flutter%22+OR+%22react+native%22+OR+%22mobile+developer%22)+lagos+OR+remote',
  },
  {
    platform: 'Wellfound / Startups',
    title: 'Global startup Flutter & React Native remote roles',
    url: 'https://www.google.com/search?q=site:wellfound.com+(flutter+OR+%22react+native%22)+remote',
  },
];

export function SourcesImportView({
  cronSettings,
  cronLogs,
  profile,
  isFetching,
  fullState,
  onUpdateCron,
  onRunCron,
  onOpenQuickImport,
  onImportBackup,
  onToast,
}: SourcesImportViewProps) {
  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(fullState, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `uche-job-command-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('Backup JSON downloaded');
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as AppState;
        if (Array.isArray(parsed.jobs) && parsed.profile) {
          onImportBackup(parsed);
          onToast('Backup restored successfully');
        } else {
          onToast('Invalid backup file format');
        }
      } catch {
        onToast('Could not parse JSON backup');
      }
    };
    reader.readAsText(file);
  };

  const toggleSource = (key: keyof CronSettings['enabledSources']) => {
    onUpdateCron({
      ...cronSettings,
      enabledSources: {
        ...cronSettings.enabledSources,
        [key]: !cronSettings.enabledSources[key],
      },
    });
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Sources, Cron &amp; Backup</h1>
          <p className="page-subtitle">
            Automated scanning for public APIs, plus smart launchers for LinkedIn, X, and Instagram.
          </p>
        </div>
        <div className="row-wrap">
          <button type="button" className="btn btn-secondary" onClick={onOpenQuickImport}>
            <Plus size={15} />
            Quick-Import Post
          </button>
          <button type="button" className="btn btn-primary" onClick={onRunCron} disabled={isFetching}>
            <RefreshCw size={15} />
            {isFetching ? 'Running...' : 'Run Cron Now'}
          </button>
        </div>
      </div>

      <div className="two-col">
        <div className="stack-md">
          <div className="card card-pad stack-md">
            <div className="row-between">
              <h3>Automated Job Scan ("Cron")</h3>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={cronSettings.enabled}
                  onChange={(e) => onUpdateCron({ ...cronSettings, enabled: e.target.checked })}
                />
                Enabled while tab open
              </label>
            </div>

            <div className="field">
              <label>Auto-refresh interval</label>
              <select
                className="select"
                value={cronSettings.intervalMinutes}
                onChange={(e) =>
                  onUpdateCron({ ...cronSettings, intervalMinutes: Number(e.target.value) })
                }
              >
                <option value={0}>Manual only</option>
                <option value={15}>Every 15 minutes</option>
                <option value={30}>Every 30 minutes</option>
                <option value={60}>Every 1 hour</option>
                <option value={360}>Every 6 hours</option>
              </select>
            </div>

            <div className="stack-sm">
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--ink-secondary)' }}>
                Active Public API Sources
              </div>
              {(
                [
                  { id: 'remotive', label: 'Remotive API (Remote Software Dev)' },
                  { id: 'arbeitnow', label: 'Arbeitnow API (Global / EMEA / Remote)' },
                  { id: 'jobicy', label: 'Jobicy API (Remote Engineering)' },
                  { id: 'hn', label: 'Hacker News — "Ask HN: Who is hiring?"' },
                ] as const
              ).map((src) => (
                <label
                  key={src.id}
                  style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, cursor: 'pointer' }}
                >
                  <input
                    type="checkbox"
                    checked={cronSettings.enabledSources[src.id]}
                    onChange={() => toggleSource(src.id)}
                  />
                  <span>{src.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="card card-pad stack-sm">
            <h3>Smart Search Launchers (LinkedIn · X · Instagram)</h3>
            <p style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
              Social platforms block automated scraping via login walls. Open these targeted live searches, then paste any promising post into <strong>Quick-Import</strong>.
            </p>
            <div className="stack-sm" style={{ marginTop: 4 }}>
              {SOCIAL_SEARCH_LINKS.map((link) => (
                <a
                  key={link.title}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="card card-pad"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 14px',
                    textDecoration: 'none',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 13, color: 'var(--ink-primary)' }}>
                      {link.platform}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>{link.title}</div>
                  </div>
                  <ExternalLink size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="stack-md">
          <div className="card card-pad stack-sm">
            <h3>Cron Run Logs ({cronLogs.length})</h3>
            {cronLogs.length === 0 ? (
              <p style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
                No scans run in this session yet. Click <strong>Run Cron Now</strong> to fetch live roles.
              </p>
            ) : (
              cronLogs.slice(0, 6).map((log) => (
                <div
                  key={log.id}
                  style={{
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '10px 12px',
                    fontSize: 12.5,
                  }}
                >
                  <div className="row-between" style={{ marginBottom: 4 }}>
                    <strong>
                      {log.trigger === 'manual' ? 'Manual Scan' : 'Scheduled Scan'} · +{log.totalAdded} added
                    </strong>
                    <span className="mono" style={{ color: 'var(--ink-tertiary)', fontSize: 11.5 }}>
                      {relativeTime(log.ranAt)}
                    </span>
                  </div>
                  <div style={{ color: 'var(--ink-secondary)', fontSize: 12 }}>
                    {log.sources.map((s) => (
                      <div key={s.source}>
                        {s.label}:{' '}
                        {s.error ? (
                          <span style={{ color: 'var(--crimson)' }}>Error ({s.error})</span>
                        ) : (
                          <span>
                            {s.fetched} fetched → {s.relevant} relevant → <strong>{s.added} new</strong>
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="card card-pad stack-sm">
            <h3>Master Resume Profile (Truthfulness Source)</h3>
            <p style={{ fontSize: 12.5, color: 'var(--ink-secondary)' }}>
              <strong>{profile.fullName}</strong> · {profile.experiences.length} experience roles ·{' '}
              {profile.projects.length} projects · {profile.skillCategories.length} skill groups verified from your PDF.
            </p>
            <div className="row-wrap" style={{ marginTop: 4 }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={exportBackup}>
                <Download size={13} /> Export JSON Backup
              </button>
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={13} /> Restore Backup
                <input
                  type="file"
                  accept="application/json"
                  style={{ display: 'none' }}
                  onChange={handleFileImport}
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
