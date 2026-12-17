// Career statistics computed from data saved in this browser. No external data.
import type { Application, ApplicationStatus, ResumeAnalysis } from '../../types/models';

export const PROGRESSED: ApplicationStatus[] = ['under-review', 'interview', 'assessment', 'offer'];

export function countByStatus(apps: Application[]): Record<ApplicationStatus, number> {
  const counts = {
    saved: 0, applied: 0, 'under-review': 0, interview: 0, assessment: 0, offer: 0, rejected: 0, withdrawn: 0,
  } as Record<ApplicationStatus, number>;
  apps.forEach((a) => {
    counts[a.status] += 1;
  });
  return counts;
}

/** Share of sent applications (not just saved) that moved beyond "applied". */
export function progressRate(apps: Application[]): number | null {
  const sent = apps.filter((a) => a.status !== 'saved' && a.status !== 'withdrawn');
  if (sent.length === 0) return null;
  const progressed = sent.filter((a) => PROGRESSED.includes(a.status)).length;
  return Math.round((progressed / sent.length) * 100);
}

/** Applications per month for the last `months` months, oldest first. Applications without a date are skipped. */
export function monthlyApplications(apps: Application[], months = 6, today = new Date()): { label: string; count: number }[] {
  const buckets: { key: string; label: string; count: number }[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    buckets.push({ key, label: d.toLocaleString('en-GB', { month: 'short' }), count: 0 });
  }
  apps.forEach((a) => {
    const key = a.appliedDate.slice(0, 7);
    const bucket = buckets.find((b) => b.key === key);
    if (bucket) bucket.count += 1;
  });
  return buckets.map(({ label, count }) => ({ label, count }));
}

export function analysisHistory(analyses: ResumeAnalysis[]): { label: string; score: number }[] {
  return [...analyses]
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    .slice(-8)
    .map((a) => ({ label: new Date(a.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }), score: a.overallScore }));
}
