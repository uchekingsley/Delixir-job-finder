import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Menu, RefreshCw, Plus } from 'lucide-react';
import type {
  AnswerItem,
  AppState,
  CronSettings,
  FxRates,
  Job,
  JobStatus,
  NavView,
  OutreachLead,
  PrepQuestion,
  TailoredResumeSnapshot,
} from './types';
import { loadState, saveState } from './services/storage';
import { fetchPreScrapedFeed, runJobDiscoveryCron } from './services/jobFetcher';
import { Sidebar } from './components/Sidebar';
import { OverviewView } from './components/OverviewView';
import { JobsView } from './components/JobsView';
import { JobDetailModal } from './components/JobDetailModal';
import { TrackerView } from './components/TrackerView';
import { OutreachView } from './components/OutreachView';
import { AnswersPrepView } from './components/AnswersPrepView';
import { RateCalculatorView } from './components/RateCalculatorView';
import { SourcesImportView } from './components/SourcesImportView';
import { QuickImportModal } from './components/QuickImportModal';
import { PrintableResume } from './components/PrintableResume';

const VIEW_LABELS: Record<NavView, string> = {
  overview: 'Overview',
  jobs: 'Jobs Feed',
  tracker: 'Tracker & Analytics',
  outreach: 'Cold Outreach',
  answers: 'Answers & Prep',
  rates: 'Rate Calculator',
  sources: 'Sources & Cron',
};

export function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [activeView, setActiveView] = useState<NavView>('overview');
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [quickImportOpen, setQuickImportOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [printSnapshot, setPrintSnapshot] = useState<TailoredResumeSnapshot | null>(null);

  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [activeView]);

  // Quietly merge any new listings from the scheduled GitHub Actions jobs-feed.json
  useEffect(() => {
    let cancelled = false;
    void fetchPreScrapedFeed().then((feed) => {
      if (cancelled || feed.jobs.length === 0) return;
      setState((prev) => {
        const existingSignatures = new Set(prev.jobs.map((j) => j.signature));
        const additions = feed.jobs.filter((j) => j.signature && !existingSignatures.has(j.signature));
        if (additions.length === 0) return prev;
        return {
          ...prev,
          jobs: [...additions, ...prev.jobs],
          cronSettings: {
            ...prev.cronSettings,
            lastRunAt: feed.updatedAt ?? prev.cronSettings.lastRunAt,
          },
        };
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const executeCron = useCallback(
    async (trigger: 'manual' | 'scheduled') => {
      if (isFetching) return;
      setIsFetching(true);
      try {
        const current = stateRef.current;
        const { newJobs, log, duplicateHits } = await runJobDiscoveryCron(
          current.jobs,
          current.cronSettings,
          trigger
        );
        setState((prev) => {
          const updatedExisting = prev.jobs.map((j) =>
            duplicateHits[j.signature]
              ? { ...j, duplicateCount: (j.duplicateCount ?? 0) + duplicateHits[j.signature] }
              : j
          );
          return {
            ...prev,
            jobs: [...newJobs, ...updatedExisting],
            cronLogs: [log, ...prev.cronLogs].slice(0, 25),
            cronSettings: {
              ...prev.cronSettings,
              lastRunAt: log.ranAt,
            },
          };
        });
        if (trigger === 'manual') {
          showToast(
            newJobs.length > 0
              ? `Scan complete: ${newJobs.length} new matching role(s) added`
              : `Scan complete: no new roles (${log.duplicatesSkipped} duplicates skipped)`
          );
        }
      } finally {
        setIsFetching(false);
      }
    },
    [isFetching, showToast]
  );

  // Scheduled auto-refresh ("Cron") while app is open
  useEffect(() => {
    const { enabled, intervalMinutes } = state.cronSettings;
    if (!enabled || intervalMinutes <= 0) return;
    const id = setInterval(() => {
      void executeCron('scheduled');
    }, intervalMinutes * 60 * 1000);
    return () => clearInterval(id);
  }, [state.cronSettings.enabled, state.cronSettings.intervalMinutes, executeCron]);

  const selectedJob = useMemo(
    () => state.jobs.find((j) => j.id === selectedJobId) ?? null,
    [state.jobs, selectedJobId]
  );

  const selectedSnapshot = useMemo(() => {
    if (!selectedJob?.resumeSnapshotId) return null;
    return state.resumeSnapshots.find((s) => s.id === selectedJob.resumeSnapshotId) ?? null;
  }, [selectedJob, state.resumeSnapshots]);

  const counts = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const overdueFollowUps = state.jobs.filter(
      (j) => j.followUpDate && j.followUpDate <= todayStr && j.status === 'applied'
    ).length;
    const pipeline = state.jobs.filter((j) => j.status !== 'new').length;
    return {
      jobs: state.jobs.length,
      overdueFollowUps,
      pipeline,
      outreach: state.outreach.length,
    };
  }, [state.jobs, state.outreach]);

  const handleUpdateJob = (updated: Job) => {
    setState((prev) => ({
      ...prev,
      jobs: prev.jobs.map((j) => (j.id === updated.id ? updated : j)),
    }));
  };

  const handleUpdateJobStatus = (jobId: string, status: JobStatus) => {
    const now = new Date().toISOString();
    const fiveDaysOut = new Date(Date.now() + 5 * 86400 * 1000).toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      jobs: prev.jobs.map((j) =>
        j.id === jobId
          ? {
              ...j,
              status,
              appliedAt: status === 'applied' && !j.appliedAt ? now : j.appliedAt,
              followUpDate:
                status === 'applied' && !j.followUpDate ? fiveDaysOut : j.followUpDate,
              activity: [
                { id: `act-${Date.now()}`, date: now, action: `Moved to ${status}` },
                ...j.activity,
              ],
            }
          : j
      ),
    }));
    showToast(`Moved to ${status}`);
  };

  const handleDeleteJob = (jobId: string) => {
    setState((prev) => ({
      ...prev,
      jobs: prev.jobs.filter((j) => j.id !== jobId),
    }));
    showToast('Job removed');
  };

  const handleImportJob = (job: Job) => {
    setState((prev) => ({
      ...prev,
      jobs: [job, ...prev.jobs],
    }));
    setSelectedJobId(job.id);
    showToast('Post imported & analyzed');
  };

  const handleSaveSnapshot = (snapshot: TailoredResumeSnapshot, linkToJob: boolean) => {
    setState((prev) => ({
      ...prev,
      resumeSnapshots: [
        snapshot,
        ...prev.resumeSnapshots.filter((s) => s.id !== snapshot.id),
      ],
      jobs: linkToJob
        ? prev.jobs.map((j) =>
            j.id === snapshot.jobId
              ? {
                  ...j,
                  resumeSnapshotId: snapshot.id,
                  resumeVariantLabel: snapshot.label,
                }
              : j
          )
        : prev.jobs,
    }));
  };

  const handlePrintSnapshot = (snapshot: TailoredResumeSnapshot) => {
    setPrintSnapshot(snapshot);
    setTimeout(() => {
      window.print();
    }, 80);
  };

  const handleAddLead = (lead: OutreachLead) => {
    setState((prev) => ({ ...prev, outreach: [lead, ...prev.outreach] }));
  };

  const handleUpdateLead = (lead: OutreachLead) => {
    setState((prev) => ({
      ...prev,
      outreach: prev.outreach.map((l) => (l.id === lead.id ? lead : l)),
    }));
  };

  const handleDeleteLead = (id: string) => {
    setState((prev) => ({ ...prev, outreach: prev.outreach.filter((l) => l.id !== id) }));
    showToast('Lead removed');
  };

  const handleAddAnswer = (item: AnswerItem) => {
    setState((prev) => ({ ...prev, answers: [item, ...prev.answers] }));
  };

  const handleDeleteAnswer = (id: string) => {
    setState((prev) => ({ ...prev, answers: prev.answers.filter((a) => a.id !== id) }));
  };

  const handleAddPrep = (item: PrepQuestion) => {
    setState((prev) => ({ ...prev, prepQuestions: [item, ...prev.prepQuestions] }));
  };

  const handleDeletePrep = (id: string) => {
    setState((prev) => ({
      ...prev,
      prepQuestions: prev.prepQuestions.filter((q) => q.id !== id),
    }));
  };

  const handleUpdateCron = (cronSettings: CronSettings) => {
    setState((prev) => ({ ...prev, cronSettings }));
  };

  const handleUpdateFxRates = (fxRates: FxRates) => {
    setState((prev) => ({ ...prev, fxRates }));
  };

  return (
    <>
      <div className="app-shell">
        <Sidebar
          activeView={activeView}
          onNavigate={setActiveView}
          counts={counts}
          cronSettings={state.cronSettings}
          isFetching={isFetching}
          onRunCron={() => void executeCron('manual')}
          onOpenQuickImport={() => setQuickImportOpen(true)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="main-area">
          <header className="topbar">
            <div className="topbar-left">
              <button
                type="button"
                className="mobile-menu-btn"
                aria-label="Open menu"
                onClick={() => setMobileMenuOpen(true)}
              >
                <Menu size={18} />
              </button>
              <div className="topbar-crumb">
                Job Command Center / <strong>{VIEW_LABELS[activeView]}</strong>
              </div>
            </div>

            <div className="topbar-actions">
              <button
                id="topbar-scan-btn"
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => void executeCron('manual')}
                disabled={isFetching}
              >
                <RefreshCw size={13} />
                {isFetching ? 'Scanning...' : 'Scan'}
              </button>
              <button
                id="topbar-import-btn"
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setQuickImportOpen(true)}
              >
                <Plus size={13} />
                Import
              </button>
            </div>
          </header>

          <main className="content">
            {activeView === 'overview' && (
              <OverviewView
                jobs={state.jobs}
                profile={state.profile}
                lastLog={state.cronLogs[0]}
                isFetching={isFetching}
                onRunCron={() => void executeCron('manual')}
                onOpenJob={(job) => setSelectedJobId(job.id)}
                onNavigate={setActiveView}
                onOpenQuickImport={() => setQuickImportOpen(true)}
              />
            )}

            {activeView === 'jobs' && (
              <JobsView
                jobs={state.jobs}
                profile={state.profile}
                isFetching={isFetching}
                onRunCron={() => void executeCron('manual')}
                onOpenJob={(job) => setSelectedJobId(job.id)}
                onOpenQuickImport={() => setQuickImportOpen(true)}
              />
            )}

            {activeView === 'tracker' && (
              <TrackerView
                jobs={state.jobs}
                onOpenJob={(job) => setSelectedJobId(job.id)}
                onUpdateStatus={handleUpdateJobStatus}
              />
            )}

            {activeView === 'outreach' && (
              <OutreachView
                leads={state.outreach}
                profile={state.profile}
                onAddLead={handleAddLead}
                onUpdateLead={handleUpdateLead}
                onDeleteLead={handleDeleteLead}
                onToast={showToast}
              />
            )}

            {activeView === 'answers' && (
              <AnswersPrepView
                answers={state.answers}
                prepQuestions={state.prepQuestions}
                onAddAnswer={handleAddAnswer}
                onDeleteAnswer={handleDeleteAnswer}
                onAddPrep={handleAddPrep}
                onDeletePrep={handleDeletePrep}
                onToast={showToast}
              />
            )}

            {activeView === 'rates' && (
              <RateCalculatorView fxRates={state.fxRates} onUpdateFxRates={handleUpdateFxRates} />
            )}

            {activeView === 'sources' && (
              <SourcesImportView
                cronSettings={state.cronSettings}
                cronLogs={state.cronLogs}
                profile={state.profile}
                isFetching={isFetching}
                fullState={state}
                onUpdateCron={handleUpdateCron}
                onRunCron={() => void executeCron('manual')}
                onOpenQuickImport={() => setQuickImportOpen(true)}
                onImportBackup={(next) => setState(next)}
                onToast={showToast}
              />
            )}
          </main>
        </div>
      </div>

      {selectedJob && (
        <JobDetailModal
          job={selectedJob}
          profile={state.profile}
          prepQuestions={state.prepQuestions}
          existingSnapshot={selectedSnapshot}
          onClose={() => setSelectedJobId(null)}
          onUpdateJob={handleUpdateJob}
          onSaveSnapshot={handleSaveSnapshot}
          onPrintSnapshot={handlePrintSnapshot}
          onDeleteJob={handleDeleteJob}
          onToast={showToast}
        />
      )}

      {quickImportOpen && (
        <QuickImportModal onClose={() => setQuickImportOpen(false)} onImport={handleImportJob} />
      )}

      <PrintableResume profile={state.profile} snapshot={printSnapshot} />

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  );
}

export default App;
