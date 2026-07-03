export const BIRTH_DATE = new Date(2003, 3, 16, 0, 0, 0);

export interface Elapsed {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function elapsedSince(birth: Date, now: Date = new Date()): Elapsed {
  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();
  let days = now.getDate() - birth.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const anchor = new Date(birth);
  anchor.setFullYear(birth.getFullYear() + years);
  anchor.setMonth(birth.getMonth() + months);
  anchor.setDate(anchor.getDate() + days);

  let remainder = Math.max(0, now.getTime() - anchor.getTime());
  const hours = Math.floor(remainder / 3_600_000);
  remainder -= hours * 3_600_000;
  const minutes = Math.floor(remainder / 60_000);
  remainder -= minutes * 60_000;
  const seconds = Math.floor(remainder / 1_000);

  return { years, months, days, hours, minutes, seconds };
}
