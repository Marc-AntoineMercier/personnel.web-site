import type { ProjectPeriod } from './project.types';

export function formatProjectDate(month: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${month}-01T00:00:00Z`));
}

export function formatProjectPeriod(
  period: ProjectPeriod,
  locale: string,
  ongoing: string,
): string {
  const from = formatProjectDate(period.from, locale);

  if (period.to === undefined) return `${from} – ${ongoing}`;
  if (period.to === period.from) return from;

  return `${from} – ${formatProjectDate(period.to, locale)}`;
}
