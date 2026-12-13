import type {
  Application,
  CareerRoadmap,
  InterviewSession,
  JobDescription,
  JobMatchResult,
  Portfolio,
  Preferences,
  Profile,
  Resume,
  ResumeAnalysis,
  ResumeVersion,
} from '../../types/models';
import { STORAGE_KEYS, storage } from '../storage/storageAdapter';
import { createCollection, createSingleton } from './repository';
import { normalizeResume } from '../cv/resumeFactory';
import {
  demoApplications,
  demoPortfolio,
  demoPreferences,
  demoProfile,
  demoResumes,
  demoResumeVersions,
} from '../../data/sampleData';

// Seed demo data on first run only. Once the user has any data, the seed is never re-applied.
const SEED_FLAG = 'demo-seeded';

export const repositories = {
  profile: createSingleton<Profile>(STORAGE_KEYS.profile, () => demoProfile()),
  preferences: createSingleton<Preferences>(STORAGE_KEYS.preferences, () => demoPreferences()),
  portfolio: createSingleton<Portfolio>(STORAGE_KEYS.portfolio, () => demoPortfolio()),
  resumes: {
    ...createCollection<Resume>(STORAGE_KEYS.resumes),
    // Normalise on read so CVs saved before photos/extra sections existed still load.
    list: () => createCollection<Resume>(STORAGE_KEYS.resumes).list().map((r) => normalizeResume(r)),
    get: (id: string) => createCollection<Resume>(STORAGE_KEYS.resumes).list().map((r) => normalizeResume(r)).find((r) => r.id === id),
  },
  resumeVersions: createCollection<ResumeVersion>(STORAGE_KEYS.resumeVersions),
  analyses: createCollection<ResumeAnalysis>(STORAGE_KEYS.analyses),
  jobs: createCollection<JobDescription>(STORAGE_KEYS.jobs),
  matches: createCollection<JobMatchResult>(STORAGE_KEYS.matches),
  roadmaps: createCollection<CareerRoadmap>(STORAGE_KEYS.roadmaps),
  interviews: createCollection<InterviewSession>(STORAGE_KEYS.interviews),
  applications: createCollection<Application>(STORAGE_KEYS.applications),
};

/** Ensures sample data exists for demonstration. Safe to call repeatedly. */
export function ensureDemoSeed(): void {
  if (storage.read<boolean>(SEED_FLAG, false)) return;
  if (repositories.resumes.list().length === 0) {
    repositories.resumes.replaceAll(demoResumes());
    repositories.resumeVersions.replaceAll(demoResumeVersions());
  }
  if (repositories.applications.list().length === 0) {
    repositories.applications.replaceAll(demoApplications());
  }
  storage.write(SEED_FLAG, true);
}

/** Removes every stored record and re-seeds the demo data on next read. */
export function resetAllData(): void {
  Object.values(STORAGE_KEYS).forEach((key) => storage.remove(key));
  storage.remove(SEED_FLAG);
  ensureDemoSeed();
}

/** Deletes every record the user created (used by "Delete my data"). */
export function deleteAllUserData(): void {
  storage.clearAll();
}
