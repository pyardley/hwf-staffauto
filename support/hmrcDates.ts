import { dateParts, DateParts } from './testData';

export function previousCalendarMonth(now = new Date()) {
  const from = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const to = new Date(now.getFullYear(), now.getMonth(), 0);
  return { from: dateParts(from), to: dateParts(to) };
}

export function previousThreeCalendarMonths(now = new Date()) {
  const from = new Date(now.getFullYear(), now.getMonth() - 3, 1);
  const to = new Date(now.getFullYear(), now.getMonth(), 0);
  return { from: dateParts(from), to: dateParts(to) };
}

export function invalidMonthRange(range: { from: DateParts; to: DateParts }) {
  return {
    from: range.from,
    to: { ...range.to, day: range.from.day },
  };
}
