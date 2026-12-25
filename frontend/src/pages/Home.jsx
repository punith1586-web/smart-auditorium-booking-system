import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Users,
  Monitor,
  Volume2,
  MessageSquare,
  CalendarCheck2,
  AlertCircle,
  Sparkles,
  Lock,
  Info,
} from 'lucide-react';
import InteractiveCalendar from '../components/InteractiveCalendar';
import BookingModal from '../components/BookingModal';
import { useAuth } from '../context/AuthContext';
import {
  TIME_SLOTS,
  getTodayStr,
  isPastDate,
  addDaysToDateStr,
  formatFullDate,
  formatShortDate,
  getInitials,
} from '../utils/dateUtils';

const API_BASE = 'http://127.0.0.1:5000/api';

const SESSION_BADGE = {
  Morning: 'bg-sky-50 text-sky-700 border-sky-200/70',
  Afternoon: 'bg-violet-50 text-violet-700 border-violet-200/70',
  Evening: 'bg-amber-50 text-amber-700 border-amber-200/70',
};

const Home = () => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [allBookings, setAllBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    userName: '',
    eventName: '',
    phoneNumber: '',
  });
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchAllBookings = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/bookings`);
      setAllBookings(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error(err);
      showToast('Failed to fetch bookings from server', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllBookings();
  }, []);

  const dayBookings = useMemo(
    () => allBookings.filter((b) => b.date === selectedDate),
    [allBookings, selectedDate]
  );

  const isSelectedPast = isPastDate(selectedDate);

  const enrichedSlots = useMemo(() => {
    return TIME_SLOTS.map((slot) => {
      const booking = dayBookings.find(
        (b) => b.slot === slot.id && (b.status === 'approved' || b.status === 'pending')
      );
      let status = 'available';
      if (booking) {
        status = booking.status === 'approved' ? 'booked' : 'pending';
      }
      return {
        ...slot,
        status,
        booking,
      };
    });
  }, [dayBookings]);

  const counts = useMemo(() => {
    const booked = enrichedSlots.filter((s) => s.status === 'booked').length;
    const pending = enrichedSlots.filter((s) => s.status === 'pending').length;
    const available = enrichedSlots.filter((s) => s.status === 'available').length;
    return {
      all: enrichedSlots.length,
      booked,
      pending,
      available,
    };
  }, [enrichedSlots]);

  const filteredSlots = useMemo(() => {
    if (statusFilter === 'all') return enrichedSlots;
    return enrichedSlots.filter((s) => s.status === statusFilter);
  }, [enrichedSlots, statusFilter]);

  const handleOpenModal = (slotId) => {
    if (isSelectedPast) return;
    setSelectedSlot(slotId);
    setFormData({
      userName: user?.fullName || '',
      eventName: '',
      phoneNumber: user?.phoneNumber || '',
    });
    setModalOpen(true);
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await axios.post(`${API_BASE}/book`, {
        ...formData,
        date: selectedDate,
        slot: selectedSlot,
      });
      showToast('Booking submitted! Awaiting admin approval.');
      setModalOpen(false);
      setFormData({ userName: '', eventName: '', phoneNumber: '' });
      await fetchAllBookings();
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to submit booking', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const approvedPct = (counts.booked / TIME_SLOTS.length) * 100;
  const pendingPct = (counts.pending / TIME_SLOTS.length) * 100;

  return (
    <div className="space-y-8">
      {/* Floating Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className={`fixed bottom-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-2xl text-white text-sm font-semibold flex items-center gap-2.5 border ${
              toast.type === 'error'
                ? 'bg-rose-600 border-rose-500 shadow-rose-600/30'
                : 'bg-slate-900 border-slate-700 shadow-slate-900/30'
            }`}
          >
            {toast.type === 'error' ? (
              <XCircle size={18} className="text-rose-200 shrink-0" />
            ) : (
              <CheckCircle2 size={18} className="text-emerald-400 shrink-0" />
            )}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Showcase Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 lg:p-10 shadow-xl shadow-indigo-950/15 border border-slate-800/80"
      >
        {/* Ambient Decorative Glows */}
        <div className="absolute inset-0 hero-dot-grid opacity-30 pointer-events-none" />
        <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-violet-500/25 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-[11px] font-bold uppercase tracking-widest text-indigo-200 mb-4">
              <Sparkles size={12} className="text-indigo-300" />
              Main Auditorium · Live Schedule
            </span>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.6rem] font-extrabold tracking-tight leading-[1.1]">
              Reserve the{' '}
              <span className="bg-gradient-to-r from-indigo-300 via-violet-200 to-cyan-200 bg-clip-text text-transparent">
                Grand Auditorium
              </span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Explore live availability across the interactive monthly calendar, pick your
              preferred session, and receive automated WhatsApp confirmations.
            </p>
          </div>

          {/* Glassmorphic Live Stats */}
          <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-3 min-w-[100px]">
              <div className="flex items-center gap-1.5 text-emerald-300 text-[11px] font-bold uppercase tracking-wider">
                <CalendarCheck2 size={13} />
                Open
              </div>
              <p className="text-2xl font-extrabold text-white mt-1 tabular-nums">
                {counts.available}
                <span className="text-xs font-medium text-slate-400">/{TIME_SLOTS.length}</span>
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-3 min-w-[100px]">
              <div className="flex items-center gap-1.5 text-amber-300 text-[11px] font-bold uppercase tracking-wider">
                <AlertCircle size={13} />
                Pending
              </div>
              <p className="text-2xl font-extrabold text-white mt-1 tabular-nums">
                {counts.pending}
              </p>
            </div>
            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-4 py-3 min-w-[100px]">
              <div className="flex items-center gap-1.5 text-sky-300 text-[11px] font-bold uppercase tracking-wider">
                <MessageSquare size={13} />
                Alerts
              </div>
              <p className="text-sm font-bold text-white mt-2.5 leading-none">
                WhatsApp
              </p>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Main 12-Column Responsive Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sidebar: Sticky Calendar + Availability Meter + Venue Specs */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <InteractiveCalendar
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            allBookings={allBookings}
            totalSlotsPerDay={TIME_SLOTS.length}
          />

          {/* Day Availability Meter */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm shadow-slate-900/5 p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Day Capacity
                </p>
                <p className="text-sm font-bold text-slate-900 mt-0.5">
                  {formatShortDate(selectedDate)}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100 tabular-nums">
                {counts.available} / {TIME_SLOTS.length} open
              </span>
            </div>

            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
              <motion.div
                initial={false}
                animate={{ width: `${approvedPct}%` }}
                transition={{ duration: 0.35 }}
                className="bg-emerald-500 h-full"
                title={`${counts.booked} approved`}
              />
              <motion.div
                initial={false}
                animate={{ width: `${pendingPct}%` }}
                transition={{ duration: 0.35 }}
                className="bg-amber-400 h-full"
                title={`${counts.pending} pending`}
              />
            </div>

            <div className="mt-3 flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {counts.booked} Reserved
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                {counts.pending} Pending
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-slate-200" />
                {counts.available} Free
              </span>
            </div>
          </div>

          {/* Venue Specifications Card */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm shadow-slate-900/5 p-5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
              Venue Highlights
            </p>
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: Users, label: '450 Seats', sub: 'Tiered seating', color: 'text-indigo-600 bg-indigo-50' },
                { icon: Monitor, label: '4K Laser AV', sub: 'Dual projection', color: 'text-violet-600 bg-violet-50' },
                { icon: Volume2, label: 'Dolby Audio', sub: 'Acoustic tuned', color: 'text-sky-600 bg-sky-50' },
                { icon: MessageSquare, label: 'Live Alerts', sub: 'Twilio SMS/WA', color: 'text-emerald-600 bg-emerald-50' },
              ].map((spec) => {
                const SpecIcon = spec.icon;
                return (
                  <div
                    key={spec.label}
                    className="flex items-center gap-2.5 p-2.5 rounded-2xl bg-slate-50/80 border border-slate-100"
                  >
                    <div className={`p-2 rounded-xl shrink-0 ${spec.color}`}>
                      <SpecIcon size={15} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">{spec.label}</p>
                      <p className="text-[10px] text-slate-500 truncate">{spec.sub}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Panel: Selected Date Controls & Time Slots Grid */}
        <section className="lg:col-span-8 space-y-5">
          {/* Control Bar */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm shadow-slate-900/5 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                  Selected Schedule
                </p>
                <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight mt-0.5">
                  {formatFullDate(selectedDate)}
                </h2>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => setSelectedDate(addDaysToDateStr(selectedDate, -1))}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-indigo-300 text-slate-700 hover:text-indigo-700 text-xs font-semibold transition-all cursor-pointer"
                >
                  <ChevronLeft size={15} />
                  Prev Day
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDate(addDaysToDateStr(selectedDate, 1))}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-indigo-300 text-slate-700 hover:text-indigo-700 text-xs font-semibold transition-all cursor-pointer"
                >
                  Next Day
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>

            {/* Filter Chips */}
            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
              {[
                { key: 'all', label: 'All Slots', count: counts.all },
                { key: 'available', label: 'Available', count: counts.available },
                { key: 'pending', label: 'Pending', count: counts.pending },
                { key: 'booked', label: 'Booked', count: counts.booked },
              ].map((chip) => {
                const active = statusFilter === chip.key;
                return (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => setStatusFilter(chip.key)}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <span>{chip.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${
                        active ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-600'
                      }`}
                    >
                      {chip.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Past Date Info Banner */}
          {isSelectedPast && (
            <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-slate-100 border border-slate-200 text-slate-600 text-xs font-medium">
              <Info size={16} className="text-slate-500 shrink-0" />
              Viewing a past date — new reservations are disabled for past dates, but booking
              history remains visible.
            </div>
          )}

          {/* Slots Grid */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-44 rounded-3xl bg-white border border-slate-200/70 p-5 animate-pulse flex flex-col justify-between"
                >
                  <div className="flex justify-between">
                    <div className="h-5 w-16 bg-slate-200 rounded-full" />
                    <div className="h-5 w-20 bg-slate-200 rounded-full" />
                  </div>
                  <div className="space-y-2">
                    <div className="h-7 w-28 bg-slate-200 rounded-lg" />
                    <div className="h-3 w-36 bg-slate-100 rounded" />
                  </div>
                  <div className="h-9 w-full bg-slate-100 rounded-xl" />
                </div>
              ))}
            </div>
          ) : filteredSlots.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center">
              <div className="mx-auto w-12 h-12 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-3">
                <Clock size={22} />
              </div>
              <h3 className="text-base font-bold text-slate-800">
                No {statusFilter} slots on this date
              </h3>
              <p className="text-sm text-slate-500 mt-1">
                Try switching the filter chip above or picking another day on the calendar.
              </p>
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className="mt-4 px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-bold hover:bg-indigo-100 transition cursor-pointer"
              >
                Show All Slots
              </button>
            </div>
          ) : (
            <motion.div
              key={`${selectedDate}-${statusFilter}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22 }}
              className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4"
            >
              {filteredSlots.map((slot) => {
                const isAvailable = slot.status === 'available';
                const isBookable = isAvailable && !isSelectedPast;
                const isPending = slot.status === 'pending';
                const isBooked = slot.status === 'booked';

                return (
                  <motion.div
                    key={slot.id}
                    whileHover={isBookable ? { y: -4 } : undefined}
                    transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                    onClick={() => {
                      if (isBookable) handleOpenModal(slot.id);
                    }}
                    className={`relative rounded-3xl p-5 border flex flex-col justify-between transition-all min-h-[188px] ${
                      isBookable
                        ? 'bg-white border-slate-200/90 hover:border-indigo-400 hover:shadow-xl hover:shadow-indigo-500/10 cursor-pointer group'
                        : isPending
                        ? 'bg-amber-50/70 border-amber-200/90 shadow-sm shadow-amber-900/5'
                        : isBooked
                        ? 'bg-slate-50/90 border-slate-200/90'
                        : 'bg-slate-50/70 border-slate-200/70 opacity-75'
                    }`}
                  >
                    {/* Top Row: Session & Status */}
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                          SESSION_BADGE[slot.session]
                        }`}
                      >
                        {slot.session}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                          isAvailable && !isSelectedPast
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                            : isPending
                            ? 'bg-amber-100 text-amber-800 border border-amber-200'
                            : isBooked
                            ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                            : 'bg-slate-200/80 text-slate-600'
                        }`}
                      >
                        {isAvailable && !isSelectedPast ? (
                          <CheckCircle2 size={11} />
                        ) : isPending ? (
                          <Clock size={11} />
                        ) : isBooked ? (
                          <Lock size={10} />
                        ) : (
                          <Clock size={11} />
                        )}
                        {isBooked
                          ? 'Reserved'
                          : isPending
                          ? 'Pending'
                          : isSelectedPast
                          ? 'Closed'
                          : 'Available'}
                      </span>
                    </div>

                    {/* Middle Row: Prominent Monospace Time */}
                    <div className="my-4">
                      <p
                        className={`text-2xl font-semibold font-mono tracking-tight ${
                          isBookable ? 'text-slate-900' : 'text-slate-700'
                        }`}
                      >
                        {slot.start}
                      </p>
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 font-medium">
                        <Clock size={12} className="text-slate-400" />
                        <span>
                          {slot.start} – {slot.end}
                        </span>
                        <span className="text-slate-300">·</span>
                        <span>60 min</span>
                      </p>
                    </div>

                    {/* Bottom Section */}
                    <div className="pt-3.5 border-t border-slate-100">
                      {isBookable ? (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenModal(slot.id);
                          }}
                          className="w-full py-2.5 px-3 rounded-xl bg-indigo-50 text-indigo-700 group-hover:bg-gradient-to-r group-hover:from-indigo-600 group-hover:to-violet-600 group-hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer group-hover:shadow-md group-hover:shadow-indigo-500/20"
                        >
                          Reserve Slot
                          <ArrowRight
                            size={14}
                            className="transition-transform group-hover:translate-x-0.5"
                          />
                        </button>
                      ) : (isPending || isBooked) && slot.booking ? (
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`h-8 w-8 rounded-full shrink-0 flex items-center justify-center text-[11px] font-bold ${
                              isPending
                                ? 'bg-amber-200/80 text-amber-900'
                                : 'bg-indigo-200/80 text-indigo-900'
                            }`}
                          >
                            {getInitials(slot.booking.user_name)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">
                              {slot.booking.event_name}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">
                              {slot.booking.user_name}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center py-1.5 text-xs font-semibold text-slate-400">
                          Window Closed
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </section>
      </div>

      {/* Booking Modal */}
      <BookingModal
        isOpen={modalOpen}
        onClose={() => !submitting && setModalOpen(false)}
        selectedDate={selectedDate}
        selectedSlot={selectedSlot}
        formData={formData}
        setFormData={setFormData}
        onSubmit={handleBooking}
        submitting={submitting}
      />
    </div>
  );
};

export default Home;
