export const TIME_SLOTS = [
  { id: '09:00 AM - 10:00 AM', start: '09:00 AM', end: '10:00 AM', session: 'Morning' },
  { id: '10:00 AM - 11:00 AM', start: '10:00 AM', end: '11:00 AM', session: 'Morning' },
  { id: '11:00 AM - 12:00 PM', start: '11:00 AM', end: '12:00 PM', session: 'Morning' },
  { id: '12:00 PM - 01:00 PM', start: '12:00 PM', end: '01:00 PM', session: 'Afternoon' },
  { id: '01:00 PM - 02:00 PM', start: '01:00 PM', end: '02:00 PM', session: 'Afternoon' },
  { id: '02:00 PM - 03:00 PM', start: '02:00 PM', end: '03:00 PM', session: 'Afternoon' },
  { id: '03:00 PM - 04:00 PM', start: '03:00 PM', end: '04:00 PM', session: 'Evening' },
  { id: '04:00 PM - 05:00 PM', start: '04:00 PM', end: '05:00 PM', session: 'Evening' },
  { id: '05:00 PM - 06:00 PM', start: '05:00 PM', end: '06:00 PM', session: 'Evening' },
];

export const toLocalDateStr = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const parseLocalDate = (dateStr) => {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const getTodayStr = () => toLocalDateStr(new Date());

export const isPastDate = (dateStr) => dateStr < getTodayStr();

export const addDaysToDateStr = (dateStr, days) => {
  const d = parseLocalDate(dateStr);
  d.setDate(d.getDate() + days);
  return toLocalDateStr(d);
};

export const formatFullDate = (dateStr) => {
  const d = parseLocalDate(dateStr);
  return d.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
};

export const formatShortDate = (dateStr) => {
  const d = parseLocalDate(dateStr);
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const getMonthGridDays = (year, month) => {
  const todayStr = getTodayStr();
  const firstDayOfMonth = new Date(year, month, 1);
  const startWeekday = firstDayOfMonth.getDay(); // 0 = Sunday
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const totalCells = startWeekday + daysInMonth > 35 ? 42 : 35;
  const cells = [];

  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(year, month, i - startWeekday + 1);
    const dateStr = toLocalDateStr(cellDate);
    cells.push({
      dateStr,
      day: cellDate.getDate(),
      isCurrentMonth: cellDate.getMonth() === month && cellDate.getFullYear() === year,
      isToday: dateStr === todayStr,
      isPast: dateStr < todayStr,
    });
  }

  return cells;
};

export const getInitials = (name = '') => {
  const parts = name
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};
