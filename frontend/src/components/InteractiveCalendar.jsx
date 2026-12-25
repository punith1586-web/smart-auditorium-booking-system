import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import {
  getMonthGridDays,
  parseLocalDate,
  getTodayStr,
} from '../utils/dateUtils';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

const InteractiveCalendar = ({
  selectedDate,
  onSelectDate,
  allBookings = [],
  totalSlotsPerDay = 9,
}) => {
  const initialDate = parseLocalDate(selectedDate);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
  const [direction, setDirection] = useState(1);

  // Auto-sync viewed month if selectedDate jumps to a different month externally
  useEffect(() => {
    const parsed = parseLocalDate(selectedDate);
    if (parsed.getFullYear() !== viewYear || parsed.getMonth() !== viewMonth) {
      const currentKey = viewYear * 12 + viewMonth;
      const targetKey = parsed.getFullYear() * 12 + parsed.getMonth();
      setDirection(targetKey >= currentKey ? 1 : -1);
      setViewYear(parsed.getFullYear());
      setViewMonth(parsed.getMonth());
    }
  }, [selectedDate]);

  const bookingsByDate = useMemo(() => {
    const map = {};
    for (const b of allBookings) {
      if (b.status !== 'approved' && b.status !== 'pending') continue;
      if (!map[b.date]) {
        map[b.date] = { approved: 0, pending: 0 };
      }
      if (b.status === 'approved') map[b.date].approved += 1;
      if (b.status === 'pending') map[b.date].pending += 1;
    }
    return map;
  }, [allBookings]);

  const gridDays = useMemo(
    () => getMonthGridDays(viewYear, viewMonth),
    [viewYear, viewMonth]
  );

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const handlePrevMonth = () => {
    setDirection(-1);
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    setDirection(1);
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleToday = () => {
    const todayStr = getTodayStr();
    const today = parseLocalDate(todayStr);
    const currentKey = viewYear * 12 + viewMonth;
    const targetKey = today.getFullYear() * 12 + today.getMonth();
    setDirection(targetKey >= currentKey ? 1 : -1);
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    onSelectDate(todayStr);
  };

  const monthKey = `${viewYear}-${viewMonth}`;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm shadow-slate-900/5 overflow-hidden">
      {/* Header */}
      <div className="px-5 pt-5 pb-4 border-b border-slate-100">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 text-indigo-600">
            <CalendarIcon size={16} />
            <span className="text-xs font-bold uppercase tracking-wider">
              Interactive Calendar
            </span>
          </div>
          <button
            type="button"
            onClick={handleToday}
            className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200/60 transition-colors cursor-pointer"
          >
            Today
          </button>
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
            {monthLabel}
          </h2>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Previous month"
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 hover:border-indigo-200 transition-colors cursor-pointer"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Next month"
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 hover:border-indigo-200 transition-colors cursor-pointer"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Body */}
      <div className="p-4">
        <div className="grid grid-cols-7 mb-2">
          {WEEKDAYS.map((wd) => (
            <div
              key={wd}
              className="text-center text-[11px] font-bold uppercase tracking-wider text-slate-400 py-1"
            >
              {wd}
            </div>
          ))}
        </div>

        <div className="overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={monthKey}
              initial={{ opacity: 0, x: direction * 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -18 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="grid grid-cols-7 gap-1"
            >
              {gridDays.map((cell) => {
                const isSelected = cell.dateStr === selectedDate;
                const counts = bookingsByDate[cell.dateStr] || { approved: 0, pending: 0 };
                const occupied = counts.approved + counts.pending;
                const available = Math.max(0, totalSlotsPerDay - occupied);
                const isFull = occupied >= totalSlotsPerDay;

                // Build up to 3 visual indicator dots
                const dots = [];
                if (isFull) {
                  dots.push('full');
                } else {
                  if (counts.approved > 0) dots.push('approved');
                  if (counts.pending > 0) dots.push('pending');
                  if (counts.approved >= 2 && dots.length < 3) dots.push('approved');
                }

                const tooltip = `${cell.dateStr}: ${counts.approved} booked, ${counts.pending} pending, ${available} available`;

                return (
                  <button
                    key={cell.dateStr}
                    type="button"
                    onClick={() => onSelectDate(cell.dateStr)}
                    title={tooltip}
                    className={`relative h-11 rounded-xl flex flex-col items-center justify-center transition-all cursor-pointer group ${
                      isSelected
                        ? 'bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-bold shadow-md shadow-indigo-500/30 scale-[1.03] z-10'
                        : cell.isToday
                        ? 'ring-2 ring-indigo-500/50 bg-indigo-50/70 text-indigo-700 font-bold hover:bg-indigo-100/70'
                        : !cell.isCurrentMonth
                        ? 'text-slate-300 hover:bg-slate-50 hover:text-slate-500 font-medium'
                        : cell.isPast
                        ? 'text-slate-400 hover:bg-slate-100/80 font-medium'
                        : 'text-slate-700 hover:bg-indigo-50/70 hover:text-indigo-700 font-semibold'
                    }`}
                  >
                    <span className="text-xs leading-none tabular-nums">{cell.day}</span>
                    <div className="flex items-center justify-center gap-0.5 mt-1 h-1.5">
                      {dots.map((type, idx) => (
                        <span
                          key={idx}
                          className={`h-1.5 w-1.5 rounded-full ${
                            isSelected
                              ? 'bg-white/90'
                              : type === 'full'
                              ? 'bg-rose-500'
                              : type === 'approved'
                              ? 'bg-emerald-500'
                              : 'bg-amber-400'
                          }`}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Legend */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-gradient-to-br from-indigo-600 to-violet-600" />
            Selected
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Approved
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            Pending
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-500" />
            Full
          </span>
        </div>
      </div>
    </div>
  );
};

export default InteractiveCalendar;
