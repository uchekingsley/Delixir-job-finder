import type { AppState } from '../types';
import { MASTER_PROFILE } from '../data/masterProfile';
import {
  DEFAULT_CRON_SETTINGS,
  DEFAULT_FX_RATES,
  SEED_ANSWERS,
  SEED_JOBS,
  SEED_OUTREACH,
  SEED_PREP,
} from '../data/seedData';

const STORAGE_KEY = 'uche_job_command_center_v1';

export function getInitialState(): AppState {
  return {
    version: 1,
    profile: MASTER_PROFILE,
    jobs: SEED_JOBS,
    resumeSnapshots: [],
    outreach: SEED_OUTREACH,
    answers: SEED_ANSWERS,
    prepQuestions: SEED_PREP,
    cronLogs: [],
    cronSettings: DEFAULT_CRON_SETTINGS,
    fxRates: DEFAULT_FX_RATES,
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const defaults = getInitialState();
    return {
      version: 1,
      profile: parsed.profile ?? defaults.profile,
      jobs: Array.isArray(parsed.jobs) ? parsed.jobs : defaults.jobs,
      resumeSnapshots: Array.isArray(parsed.resumeSnapshots) ? parsed.resumeSnapshots : [],
      outreach: Array.isArray(parsed.outreach) ? parsed.outreach : defaults.outreach,
      answers: Array.isArray(parsed.answers) ? parsed.answers : defaults.answers,
      prepQuestions: Array.isArray(parsed.prepQuestions) ? parsed.prepQuestions : defaults.prepQuestions,
      cronLogs: Array.isArray(parsed.cronLogs) ? parsed.cronLogs : [],
      cronSettings: {
        ...defaults.cronSettings,
        ...(parsed.cronSettings ?? {}),
        enabledSources: {
          ...defaults.cronSettings.enabledSources,
          ...(parsed.cronSettings?.enabledSources ?? {}),
        },
      },
      fxRates: {
        ...defaults.fxRates,
        ...(parsed.fxRates ?? {}),
      },
    };
  } catch {
    return getInitialState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
