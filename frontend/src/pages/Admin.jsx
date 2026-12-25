import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  X,
  ShieldAlert,
  BarChart3,
  CalendarCheck,
  AlertCircle,
  Search,
  RefreshCw,
  LogOut,
  Loader2,
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Ban,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  TIME_SLOTS,
  getTodayStr,
  addDaysToDateStr,
  parseLocalDate,
  getInitials,
} from '../utils/dateUtils';

const API_BASE = 'http://127.0.0.1:5000/api';

const StatusDonutChart = ({ stats }) => {
  const total = stats?.total || 0;
  const approved = stats?.approved || 0;
  const pending = stats?.pending || 0;
  const rejected = stats?.rejected || 0;

  const radius = 56;
  const circumference = 2 * Math.PI * radius;

  const segments = [
    { key: 'approved', label: 'Approved', value: approved, color: '#10b981', badge: 'bg-emerald-500' },
    { key: 'pending', label: 'Pending Review', value: pending, color: '#f59e0b', badge: 'bg-amber-400' },
    { key: 'rejected', label: 'Rejected / Overridden', value: rejected, color: '#f43f5e', badge: 'bg-rose-500' },
  ];

  let cumulativeOffset = 0;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm shadow-slate-900/5 p-6 h-full flex flex-col">
      <div className="mb-5">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Analytics
        </p>
        <h3 className="text-lg font-extrabold text-slate-900 tracking-tight mt-0.5">
          Status Distribution
        </h3>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6 flex-1">
        <div className="relative w-40 h-40 shrink-0">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="#f1f5f9"
              strokeWidth="16"
            />
            {total > 0 &&
              segments.map((seg) => {
                if (seg.value === 0) return null;
                const dashLength = (seg.value / total) * circumference;
                const offset = cumulativeOffset;
                cumulativeOffset += dashLength;
                return (
                  <motion.circle
                    key={seg.key}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="16"
                    strokeLinecap="butt"
                    strokeDasharray={`${dashLength} ${circumference}`}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: -offset }}
                    transition={{ duration: 0.65, ease: 'easeOut' }}
                  />
                );
              })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-3xl font-extrabold text-slate-900 tabular-nums">
              {total}
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Requests
            </span>
          </div>
        </div>

        <div className="w-full space-y-3">
          {segments.map((seg) => {
            const pct = total > 0 ? Math.round((seg.value / total) * 100) : 0;
            return (
              <div
                key={seg.key}
                className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-slate-50/80 border border-slate-100"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${seg.badge}`} />
                  <span className="text-xs font-semibold text-slate-700 truncate">
                    {seg.label}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-extrabold text-slate-900 tabular-nums">
                    {seg.value}
                  </span>
                  <span className="text-[11px] font-mono text-slate-400 w-9 text-right">
                    {pct}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const UtilizationChart = ({ bookings }) => {
  const days = useMemo(() => {
    const today = getTodayStr();
    return Array.from({ length: 7 }).map((_, i) => {
      const dateStr = addDaysToDateStr(today, i);
      const d = parseLocalDate(dateStr);
      const approved = bookings.filter((b) => b.date === dateStr && b.status === 'approved').length;
      const pending = bookings.filter((b) => b.date === dateStr && b.status === 'pending').length;
      return {
        dateStr,
        label: i === 0 ? 'Today' : d.toLocaleDateString('en-US', { weekday: 'short' }),
        sub: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        approved,
        pending,
        occupied: approved + pending,
      };
    });
  }, [bookings]);

  const maxSlots = TIME_SLOTS.length;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm shadow-slate-900/5 p-6 h-full flex flex-col">
      <div className="flex items-start justify-between gap-3 mb-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Forecast
          </p>
          <h3 className="text-lg font-extrabold text-slate-900 tracking-tight mt-0.5">
            7-Day Auditorium Utilization
          </h3>
        </div>
        <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" />
            Approved
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" />
            Pending
          </span>
        </div>
      </div>

      <div className="flex-1 flex items-end justify-between gap-2 sm:gap-3 pt-4 min-h-[180px]">
        {days.map((day) => {
          const approvedPct = (day.approved / maxSlots) * 100;
          const pendingPct = (day.pending / maxSlots) * 100;
          return (
            <div
              key={day.dateStr}
              className="flex-1 flex flex-col items-center h-full justify-end group"
              title={`${day.dateStr}: ${day.approved} approved, ${day.pending} pending (${maxSlots - day.occupied} free)`}
            >
              <span className="text-[11px] font-mono font-semibold text-slate-500 mb-1.5 tabular-nums">
                {day.occupied}/{maxSlots}
              </span>
              <div className="w-full max-w-[44px] h-32 bg-slate-100 rounded-2xl overflow-hidden flex flex-col justify-end p-0.5 border border-slate-200/60">
                <div className="w-full flex flex-col justify-end h-full rounded-xl overflow-hidden">
                  {pendingPct > 0 && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${pendingPct}%` }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                      className="w-full bg-amber-400"
                    />
                  )}
                  {approvedPct > 0 && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${approvedPct}%` }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                      className="w-full bg-gradient-to-t from-indigo-600 to-violet-500"
                    />
                  )}
                </div>
              </div>
              <span className="text-xs font-bold text-slate-700 mt-2">{day.label}</span>
              <span className="text-[10px] text-slate-400">{day.sub}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Admin = () => {
  const navigate = useNavigate();
  const { user, token, logout } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [actionLoadingId, setActionLoadingId] = useState(null);
  const [toast, setToast] = useState(null);

  const [overrideBooking, setOverrideBooking] = useState(null);
  const [overrideReason, setOverrideReason] = useState('');
  const [overrideSubmitting, setOverrideSubmitting] = useState(false);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [bookingsRes, statsRes] = await Promise.all([
        axios.get(`${API_BASE}/bookings`),
        axios.get(`${API_BASE}/admin/stats`),
      ]);
      const data = Array.isArray(bookingsRes.data) ? [...bookingsRes.data].reverse() : [];
      setBookings(data);
      setStats(statsRes.data);
    } catch (err) {
      console.error(err);
      showToast('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchData();
    }
  }, [user]);

  const handleAction = async (id, action) => {
    setActionLoadingId(id);
    try {
      await axios.post(
        `${API_BASE}/admin/action`,
        {
          bookingId: id,
          action,
          adminNotes: action === 'approve' ? 'Approved by Admin' : 'Rejected by Admin',
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      showToast(`Booking ${action}d successfully`);
      await fetchData();
    } catch (err) {
      showToast(err.response?.data?.error || 'Action failed', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleOverrideSubmit = async (e) => {
    e.preventDefault();
    if (!overrideBooking) return;
    setOverrideSubmitting(true);
    try {
      await axios.post(
        `${API_BASE}/admin/override`,
        {
          bookingId: overrideBooking.id,
          reason: overrideReason.trim() || 'Cancelled by admin.',
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      showToast('Booking overridden and user notified via WhatsApp');
      setOverrideBooking(null);
      setOverrideReason('');
      await fetchData();
    } catch (err) {
      showToast(err.response?.data?.error || 'Override failed', 'error');
    } finally {
      setOverrideSubmitting(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const statusCounts = useMemo(() => {
    return {
      all: bookings.length,
      pending: bookings.filter((b) => b.status === 'pending').length,
      approved: bookings.filter((b) => b.status === 'approved').length,
      rejected: bookings.filter((b) => b.status === 'rejected' || b.status === 'overridden').length,
    };
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'rejected'
          ? b.status === 'rejected' || b.status === 'overridden'
          : b.status === statusFilter;

      const matchesSearch =
        !q ||
        (b.event_name || '').toLowerCase().includes(q) ||
        (b.user_name || '').toLowerCase().includes(q) ||
        (b.phone_number || '').toLowerCase().includes(q) ||
        (b.date || '').toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [bookings, statusFilter, searchQuery]);

  // Role guard for non-admin accounts
  if (user?.role !== 'admin') {
    return (
      <div className="min-h-[65vh] flex items-center justify-center py-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-white rounded-3xl shadow-xl shadow-slate-900/8 border border-slate-200/80 p-8 text-center"
        >
          <div className="mx-auto w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center mb-4">
            <ShieldAlert size={28} />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Administrator Access Required
          </h2>
          <p className="text-sm text-slate-500 mt-2 leading-relaxed">
            You are currently signed in as{' '}
            <span className="font-bold text-slate-700">{user?.fullName || 'Organizer'}</span>.
            Please switch to an Administrator account to manage approvals and analytics.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 mt-6">
            <Link
              to="/"
              className="flex-1 py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center justify-center gap-2 transition"
            >
              <ArrowLeft size={14} />
              Back to Bookings
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition shadow-md shadow-indigo-500/20 cursor-pointer"
            >
              <LogOut size={14} />
              Switch to Admin
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const approvalRate =
    stats && stats.total > 0 ? Math.round((stats.approved / stats.total) * 100) : 0;

  return (
    <div className="space-y-7">
      {/* Toast */}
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

      {/* Dashboard Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl border border-slate-200/80 shadow-sm shadow-slate-900/5 p-6">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-[11px] font-bold uppercase tracking-wider mb-2">
            <ShieldCheck size={12} />
            Signed in as {user?.username}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Executive Dashboard
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Real-time auditorium utilization, approval workflows, and WhatsApp alerts.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={fetchData}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 hover:bg-white hover:border-indigo-300 hover:text-indigo-700 text-xs font-bold transition cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-xs font-bold transition shadow-sm cursor-pointer"
          >
            <LogOut size={14} />
            Sign Out
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          <div className="bg-white p-5 rounded-3xl shadow-sm shadow-slate-900/5 border border-slate-200/80 flex items-center gap-4">
            <div className="p-3.5 bg-indigo-50 text-indigo-600 rounded-2xl shrink-0">
              <BarChart3 size={22} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Total Bookings
              </p>
              <p className="text-3xl font-extrabold text-slate-900 tabular-nums mt-0.5">
                {stats.total}
              </p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl shadow-sm shadow-slate-900/5 border border-slate-200/80 flex items-center gap-4">
            <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-2xl shrink-0">
              <CalendarCheck size={22} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Approved
              </p>
              <div className="flex items-baseline gap-2 mt-0.5">
                <p className="text-3xl font-extrabold text-slate-900 tabular-nums">
                  {stats.approved}
                </p>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                  {approvalRate}%
                </span>
              </div>
            </div>
          </div>

          <div
            className={`p-5 rounded-3xl shadow-sm border flex items-center gap-4 ${
              stats.pending > 0
                ? 'bg-amber-50/80 border-amber-200/90 shadow-amber-900/5'
                : 'bg-white border-slate-200/80 shadow-slate-900/5'
            }`}
          >
            <div className="p-3.5 bg-amber-100 text-amber-700 rounded-2xl shrink-0">
              <AlertCircle size={22} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-700/80">
                Pending Review
              </p>
              <p className="text-3xl font-extrabold text-slate-900 tabular-nums mt-0.5">
                {stats.pending}
              </p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-3xl shadow-sm shadow-slate-900/5 border border-slate-200/80 flex items-center gap-4">
            <div className="p-3.5 bg-rose-50 text-rose-600 rounded-2xl shrink-0">
              <ShieldAlert size={22} />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Rejected
              </p>
              <p className="text-3xl font-extrabold text-slate-900 tabular-nums mt-0.5">
                {stats.rejected}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5">
          <StatusDonutChart stats={stats} />
        </div>
        <div className="lg:col-span-7">
          <UtilizationChart bookings={bookings} />
        </div>
      </div>

      {/* Requests Management Table */}
      <div className="bg-white rounded-3xl shadow-sm shadow-slate-900/5 border border-slate-200/80 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 tracking-tight">
              Booking Requests
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Search, filter, approve, reject, or override reservations.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search event, user, date..."
                className="w-full sm:w-60 pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 focus:bg-white focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 outline-none transition"
              />
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/70">
              {[
                { key: 'all', label: 'All' },
                { key: 'pending', label: 'Pending' },
                { key: 'approved', label: 'Approved' },
                { key: 'rejected', label: 'Rejected' },
              ].map((tab) => {
                const active = statusFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setStatusFilter(tab.key)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer inline-flex items-center gap-1.5 ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    {tab.label}
                    <span className="text-[10px] font-mono text-slate-400">
                      {statusCounts[tab.key]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 text-slate-500 text-[11px] font-bold uppercase tracking-wider border-b border-slate-100">
                <th className="px-6 py-3.5">Date & Time</th>
                <th className="px-6 py-3.5">Organizer</th>
                <th className="px-6 py-3.5">Event & Notes</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && bookings.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-sm text-slate-400">
                    Loading bookings...
                  </td>
                </tr>
              ) : filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-sm text-slate-500">
                    No booking requests match your current filter.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => {
                  const isBusy = actionLoadingId === b.id;
                  return (
                    <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-slate-900">{b.date}</div>
                        <div className="text-xs font-mono text-slate-500 mt-0.5">{b.slot}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center shrink-0">
                            {getInitials(b.user_name)}
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-slate-900">
                              {b.user_name}
                            </div>
                            <div className="text-xs font-mono text-slate-500">
                              {b.phone_number}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-semibold text-slate-800">
                          {b.event_name}
                        </div>
                        {b.admin_notes && (
                          <div className="text-xs text-slate-500 mt-0.5 max-w-xs truncate">
                            Note: {b.admin_notes}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold capitalize border ${
                            b.status === 'approved'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200/70'
                              : b.status === 'pending'
                              ? 'bg-amber-50 text-amber-800 border-amber-200/70'
                              : 'bg-rose-50 text-rose-700 border-rose-200/70'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              b.status === 'approved'
                                ? 'bg-emerald-500'
                                : b.status === 'pending'
                                ? 'bg-amber-400'
                                : 'bg-rose-500'
                            }`}
                          />
                          {b.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right whitespace-nowrap">
                        {b.status === 'pending' ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleAction(b.id, 'approve')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition shadow-sm cursor-pointer disabled:opacity-60"
                              title="Approve booking"
                            >
                              <Check size={14} />
                              Approve
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => handleAction(b.id, 'reject')}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100 transition cursor-pointer disabled:opacity-60"
                              title="Reject booking"
                            >
                              <X size={14} />
                              Reject
                            </button>
                          </div>
                        ) : b.status === 'approved' ? (
                          <button
                            type="button"
                            onClick={() => {
                              setOverrideBooking(b);
                              setOverrideReason('');
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold hover:bg-rose-100 transition cursor-pointer"
                          >
                            <Ban size={13} />
                            Override
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400 italic">Closed</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Override Cancellation Modal */}
      <AnimatePresence>
        {overrideBooking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => !overrideSubmitting && setOverrideBooking(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200"
            >
              <div className="bg-gradient-to-br from-rose-600 to-rose-700 px-6 py-5 text-white flex items-start justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-rose-100 mb-1">
                    Admin Override
                  </p>
                  <h3 className="text-lg font-extrabold tracking-tight">
                    Cancel Approved Booking
                  </h3>
                  <p className="text-xs text-rose-100 mt-1">
                    {overrideBooking.event_name} · {overrideBooking.date} ({overrideBooking.slot})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOverrideBooking(null)}
                  className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 transition cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              <form onSubmit={handleOverrideSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Reason for Cancellation
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={overrideReason}
                    onChange={(e) => setOverrideReason(e.target.value)}
                    placeholder="e.g., Urgent auditorium maintenance or VIP event conflict."
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-rose-500/30 focus:border-rose-500 outline-none transition resize-none"
                  />
                  <p className="text-[11px] text-slate-500 mt-1.5">
                    An urgent WhatsApp notification with this reason will be sent to{' '}
                    <span className="font-mono">{overrideBooking.phone_number}</span>.
                  </p>
                </div>

                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    disabled={overrideSubmitting}
                    onClick={() => setOverrideBooking(null)}
                    className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-200 transition cursor-pointer"
                  >
                    Keep Booking
                  </button>
                  <button
                    type="submit"
                    disabled={overrideSubmitting}
                    className="flex-1 px-4 py-2.5 bg-rose-600 text-white rounded-xl text-sm font-bold hover:bg-rose-700 transition shadow-md shadow-rose-500/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                  >
                    {overrideSubmitting ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        Cancelling...
                      </>
                    ) : (
                      'Confirm Override'
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Admin;
