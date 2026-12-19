import type { SiteStats } from './profile.types';

type StatsInput = {
  readonly projectCount: number;
  readonly careerStart: string;
  readonly learningCount: number;
  readonly now: Date;
};

function yearsOfPractice(careerStart: string, now: Date): number {
  const start = careerStart.trim() === '' ? Number.NaN : Number(careerStart);
  const years = now.getUTCFullYear() - start;

  return Number.isInteger(years) ? Math.max(0, years) : 0;
}

export function computeStats({
  projectCount,
  careerStart,
  learningCount,
  now,
}: StatsInput): SiteStats {
  return {
    projects: projectCount,
    yearsOfPractice: yearsOfPractice(careerStart, now),
    skillsLearning: learningCount,
  };
}
