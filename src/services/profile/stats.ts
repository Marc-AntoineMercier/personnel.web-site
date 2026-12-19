import type { SiteStats } from './profile.types';

type StatsInput = {
  readonly projectCount: number;
  readonly careerStart: string;
  readonly learningCount: number;
  readonly now: Date;
};

const YEAR = /^\d{4}$/;

function yearsOfPractice(careerStart: string, now: Date): number {
  const start = careerStart.trim();

  if (!YEAR.test(start)) return 0;

  const years = now.getUTCFullYear() - Number(start);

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
