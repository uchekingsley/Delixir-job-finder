import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import type { AppState, Job } from '../types';
import { db } from './firebase';

type MetaState = Omit<AppState, 'jobs'> & { updatedAt: string };

/**
 * Recursively strips `undefined` values because Firestore rejects them.
 */
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

export function getMetaDocRef(uid: string) {
  return doc(db, 'users', uid, 'state', 'meta');
}

export function getJobsCollectionRef(uid: string) {
  return collection(db, 'users', uid, 'jobs');
}

export function getJobDocRef(uid: string, jobId: string) {
  return doc(db, 'users', uid, 'jobs', jobId);
}

/**
 * Push only metadata (everything except `jobs`).
 */
export async function pushMeta(uid: string, state: AppState): Promise<void> {
  const { jobs: _jobs, ...rest } = state;
  const payload: MetaState = stripUndefined({
    ...rest,
    updatedAt: new Date().toISOString(),
  });
  await setDoc(getMetaDocRef(uid), payload, { merge: true });
}

/**
 * Push a single job document (upsert).
 */
export async function pushJob(uid: string, job: Job): Promise<void> {
  const payload = stripUndefined({
    ...job,
    updatedAt: new Date().toISOString(),
  });
  await setDoc(getJobDocRef(uid, job.id), payload, { merge: true });
}

/**
 * Delete a single job document.
 */
export async function deleteCloudJob(uid: string, jobId: string): Promise<void> {
  await deleteDoc(getJobDocRef(uid, jobId));
}

/**
 * Batch-push multiple jobs (chunks of 400 to stay safely below Firestore's 500-op limit).
 */
export async function pushJobsBatch(uid: string, jobs: Job[]): Promise<void> {
  if (jobs.length === 0) return;
  const now = new Date().toISOString();
  const CHUNK_SIZE = 400;
  for (let i = 0; i < jobs.length; i += CHUNK_SIZE) {
    const batch = writeBatch(db);
    const slice = jobs.slice(i, i + CHUNK_SIZE);
    for (const job of slice) {
      batch.set(
        getJobDocRef(uid, job.id),
        stripUndefined({
          ...job,
          updatedAt: now,
        }),
        { merge: true }
      );
    }
    await batch.commit();
  }
}

export interface CloudListeners {
  onMeta: (meta: Partial<MetaState> | null) => void;
  onJobs: (jobs: Job[]) => void;
  onError: (err: Error) => void;
}

/**
 * Subscribe to real-time updates for a user's `state/meta` document and `jobs` subcollection.
 */
export function subscribeToUserCloudState(
  uid: string,
  callbacks: CloudListeners
): Unsubscribe {
  const unsubMeta = onSnapshot(
    getMetaDocRef(uid),
    (snap) => {
      if (!snap.exists()) {
        callbacks.onMeta(null);
        return;
      }
      callbacks.onMeta(snap.data() as Partial<MetaState>);
    },
    (err) => callbacks.onError(err)
  );

  const unsubJobs = onSnapshot(
    getJobsCollectionRef(uid),
    (snap) => {
      const jobs: Job[] = [];
      snap.forEach((docSnap) => {
        const data = docSnap.data() as Job;
        if (data && data.id) {
          jobs.push(data);
        }
      });
      // Sort newest postedAt first so feed ordering stays consistent
      jobs.sort((a, b) => (b.postedAt || '').localeCompare(a.postedAt || ''));
      callbacks.onJobs(jobs);
    },
    (err) => callbacks.onError(err)
  );

  return () => {
    unsubMeta();
    unsubJobs();
  };
}

