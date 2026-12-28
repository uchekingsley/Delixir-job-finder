import {
  LayoutDashboard,
  Briefcase,
  KanbanSquare,
  Send,
  BookOpenCheck,
  Calculator,
  Radio,
  Plus,
  RefreshCw,
} from 'lucide-react';
import type { CronSettings, NavView } from '../types';
import { relativeTime } from '../services/analyzer';

interface SidebarProps {
  activeView: NavView;
  onNavigate: (view: NavView) => void;
  counts: {
    jobs: number;
    overdueFollowUps: number;
    pipeline: number;
    outreach: number;
  };
  cronSettings: CronSettings;
  isFetching: boolean;
  onRunCron: () => void;
  onOpenQuickImport: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  activeView,
  onNavigate,
  counts,
  cronSettings,
  isFetching,
  onRunCron,
  onOpenQuickImport,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navItems: Array<{
    id: NavView;
    label: string;
    icon: typeof LayoutDashboard;
    count?: number;
    alert?: boolean;
  }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'jobs', label: 'Jobs Feed', icon: Briefcase, count: counts.jobs },
    {
      id: 'tracker',
      label: 'Tracker & Analytics',
      icon: KanbanSquare,
      count: counts.overdueFollowUps > 0 ? counts.overdueFollowUps : counts.pipeline,
      alert: counts.overdueFollowUps > 0,
    },
    { id: 'outreach', label: 'Cold Outreach', icon: Send, count: counts.outreach },
    { id: 'answers', label: 'Answers & Prep', icon: BookOpenCheck },
    { id: 'rates', label: 'Rate Calculator', icon: Calculator },
    { id: 'sources', label: 'Sources & Cron', icon: Radio },
  ];

  const handleNav = (id: NavView) => {
    onNavigate(id);
    onCloseMobile();
  };

  return (
    <>
      <div
        className={`sidebar-scrim ${mobileOpen ? 'open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`} aria-label="Primary navigation">
        <div className="sidebar-brand">
          <div className="brand-row">
            <div className="brand-mark">UK</div>
            <div>
              <div className="brand-title">Job Command</div>
              <div className="brand-sub">Lagos · Global · Contract</div>
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Workspace</div>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                id={`nav-${item.id}`}
                type="button"
                className={`nav-item ${activeView === item.id ? 'active' : ''}`}
                onClick={() => handleNav(item.id)}
              >
                <span className="nav-item-left">
                  <Icon size={16} strokeWidth={1.9} />
                  <span>{item.label}</span>
                </span>
                {item.count !== undefined && item.count > 0 && (
                  <span className={`nav-count ${item.alert ? 'alert' : ''}`}>{item.count}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button
            id="sidebar-quick-import-btn"
            type="button"
            className="btn btn-primary"
            style={{ width: '100%' }}
            onClick={() => {
              onOpenQuickImport();
              onCloseMobile();
            }}
          >
            <Plus size={15} />
            Quick-Import Post
          </button>

          <div className="cron-status-box">
            <div className="cron-status-top">
              <span>
                <span
                  className={`status-dot ${isFetching ? 'running' : cronSettings.enabled ? '' : 'idle'}`}
                />
                {isFetching ? 'Scanning...' : cronSettings.enabled ? 'Auto-Scan On' : 'Manual Only'}
              </span>
              <button
                type="button"
                className="icon-btn"
                style={{ width: 22, height: 22 }}
                onClick={onRunCron}
                disabled={isFetching}
                title="Run job scan now"
                aria-label="Run job scan now"
              >
                <RefreshCw size={13} className={isFetching ? 'spin' : ''} />
              </button>
            </div>
            <div style={{ color: 'var(--ink-tertiary)' }}>
              {cronSettings.lastRunAt
                ? `Last run ${relativeTime(cronSettings.lastRunAt)}`
                : 'Ready to scan 4 live boards'}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
