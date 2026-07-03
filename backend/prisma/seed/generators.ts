import { Rng } from './rng';

/** Target order count for a given day, weighted higher on weekends. Floor of 4/day guarantees >=480 orders across 2 restaurants x 60 days before any multiplier. */
export function ordersForDay(rng: Rng, date: Date): number {
  const day = date.getDay(); // 0 = Sunday, 6 = Saturday
  const isWeekend = day === 0 || day === 6;
  const base = rng.int(4, 9);
  return isWeekend ? Math.round(base * 1.4) : base;
}

export function randomHourMinute(rng: Rng): { hour: number; minute: number } {
  return { hour: rng.int(11, 22), minute: rng.int(0, 59) };
}

export function daysAgo(n: number): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
}

export function atTime(date: Date, hour: number, minute: number): Date {
  const d = new Date(date);
  d.setHours(hour, minute, 0, 0);
  return d;
}
