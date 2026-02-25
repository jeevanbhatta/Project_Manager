import {
  format,
  isToday,
  isTomorrow,
  isYesterday,
  isPast,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  parseISO,
  addDays,
} from 'date-fns';

export {
  format,
  isToday,
  isTomorrow,
  isYesterday,
  isPast,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  parseISO,
  addDays,
};

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatDueDate(dateStr) {
  if (!dateStr) return '';
  const date = parseISO(dateStr);
  if (isToday(date)) return 'Today';
  if (isTomorrow(date)) return 'Tomorrow';
  if (isYesterday(date)) return 'Yesterday';
  return format(date, 'MMM d');
}

export function isDueDatePast(dateStr) {
  if (!dateStr) return false;
  const date = parseISO(dateStr);
  return isPast(date) && !isToday(date);
}

export function getWeekDays(date = new Date()) {
  const start = startOfWeek(date, { weekStartsOn: 1 }); // Monday start
  return eachDayOfInterval({
    start,
    end: addDays(start, 6),
  });
}

export function getMonthDays(date = new Date()) {
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

  return eachDayOfInterval({ start: calStart, end: calEnd });
}

export function toDateString(date) {
  return format(date, 'yyyy-MM-dd');
}

/**
 * Format minutes into a human-readable string.
 * e.g. 90 → "1h 30m", 45 → "45m", 120 → "2h", 0 → ""
 */
export function formatEstimate(minutes) {
  if (!minutes || minutes <= 0) return '';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

/**
 * Parse hours (decimal) to minutes for storage.
 * e.g. 1.5 → 90, 2 → 120, 0.25 → 15
 */
export function hoursToMinutes(hours) {
  if (!hours || isNaN(hours)) return 0;
  return Math.round(parseFloat(hours) * 60);
}

/**
 * Convert minutes to decimal hours for editing.
 * e.g. 90 → "1.5", 120 → "2", 0 → ""
 */
export function minutesToHours(minutes) {
  if (!minutes || minutes <= 0) return '';
  return (minutes / 60).toString();
}
