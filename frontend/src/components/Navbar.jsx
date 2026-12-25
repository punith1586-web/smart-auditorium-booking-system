import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import {
  Building2,
  CalendarDays,
  ShieldCheck,
  Bell,
  RefreshCw,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Inbox,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getInitials } from '../utils/dateUtils';

const API_BASE = 'http://127.0.0.1:5000/api';

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);
  const dropdownRef = useRef(null);

  const navItems = [
    { path: '/', label: 'Bookings', icon: CalendarDays },
    ...(user?.role === 'admin'
      ? [{ path: '/admin', label: 'Admin Portal', icon: ShieldCheck }]
      : []),
  ];

  const handleSignOut = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const fetchNotifications = async () => {
    setLoadingNotifs(true);
    try {
      const res = await axios.get(`${API_BASE}/notifications`);
      setNotifications(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    } finally {
      setLoadingNotifs(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleNotifs = () => {
    const next = !notifOpen;
    setNotifOpen(next);
    if (next) fetchNotifications();
  };

  const getStatusMeta = (status = '') => {
    const s = status.toLowerCase();
    if (s === 'approved') {
      return { dot: 'bg-emerald-500', icon: CheckCircle2, color: 'text-emerald-600' };
    }
    if (s === 'pending') {
      return { dot: 'bg-amber-500', icon: Clock, color: 'text-amber-600' };
    }
    return { dot: 'bg-rose-500', icon: AlertTriangle, color: 'text-rose-600' };
  };

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/25 group-hover:shadow-lg group-hover:shadow-indigo-500/35 transition-shadow">
              <Building2 size={20} strokeWidth={2.2} />
            </div>
            <div className="leading-tight">
              <span className="block text-base font-extrabold tracking-tight text-slate-900">
                Smart Auditorium
              </span>
              <span className="block text-[11px] font-medium text-slate-500 tracking-wide">
                Grand Hall Suite
              </span>
            </div>
          </Link>

          {/* Center Pill Navigation */}
          <nav
            aria-label="Primary navigation"
            className="flex items-center p-1 bg-slate-100/90 border border-slate-200/70 rounded-xl"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`relative flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                    isActive ? 'text-indigo-700' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-0 bg-white rounded-lg shadow-sm ring-1 ring-slate-200/70"
                    />
                  )}
                  <Icon size={15} className="relative z-10" />
                  <span className="relative z-10 hidden sm:inline">{item.label}</span>
                  <span className="relative z-10 sm:hidden">
                    {item.path === '/' ? 'Book' : 'Admin'}
                  </span>
                </Link>
              );
            })}
          </nav>

          {/* Right Utilities */}
          <div className="flex items-center gap-2.5 shrink-0">
            {user && (
              <div className="hidden md:flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full bg-slate-100/90 border border-slate-200/80">
                <div
                  className={`h-7 w-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0 ${
                    user.role === 'admin'
                      ? 'bg-gradient-to-br from-indigo-600 to-violet-600'
                      : 'bg-gradient-to-br from-slate-700 to-slate-900'
                  }`}
                >
                  {user.role === 'admin' ? <ShieldCheck size={14} /> : getInitials(user.fullName)}
                </div>
                <div className="leading-tight">
                  <p className="text-xs font-bold text-slate-900 max-w-[120px] truncate">
                    {user.fullName}
                  </p>
                  <p
                    className={`text-[10px] font-bold uppercase tracking-wider ${
                      user.role === 'admin' ? 'text-indigo-600' : 'text-slate-500'
                    }`}
                  >
                    {user.role === 'admin' ? 'Admin' : 'Organizer'}
                  </p>
                </div>
              </div>
            )}

            {/* Notifications Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={toggleNotifs}
                aria-label="Toggle notifications"
                className={`relative p-2.5 rounded-xl border transition-all ${
                  notifOpen
                    ? 'bg-indigo-50 border-indigo-200 text-indigo-700 shadow-sm'
                    : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
                }`}
              >
                <Bell size={18} />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-gradient-to-br from-rose-500 to-pink-600 text-white text-[10px] font-bold flex items-center justify-center shadow-sm ring-2 ring-white">
                    {notifications.length > 9 ? '9+' : notifications.length}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.97 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                    className="absolute right-0 mt-2.5 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl shadow-slate-900/12 border border-slate-200/80 overflow-hidden z-50"
                  >
                    <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50/70">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">Activity & Alerts</h3>
                        <p className="text-[11px] text-slate-500">
                          Recent booking & WhatsApp logs
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={fetchNotifications}
                        disabled={loadingNotifs}
                        className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                        title="Refresh notifications"
                      >
                        <RefreshCw size={14} className={loadingNotifs ? 'animate-spin' : ''} />
                      </button>
                    </div>

                    <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                      {loadingNotifs && notifications.length === 0 ? (
                        <div className="p-6 text-center text-sm text-slate-400">
                          Loading activity...
                        </div>
                      ) : notifications.length === 0 ? (
                        <div className="p-8 text-center">
                          <div className="mx-auto w-10 h-10 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-2">
                            <Inbox size={18} />
                          </div>
                          <p className="text-sm font-medium text-slate-600">All caught up</p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            No notifications logged yet.
                          </p>
                        </div>
                      ) : (
                        notifications.map((n, idx) => {
                          const meta = getStatusMeta(n.status);
                          const StatusIcon = meta.icon;
                          return (
                            <div
                              key={`${n.time}-${idx}`}
                              className="px-4 py-3 hover:bg-slate-50/80 transition-colors flex gap-3 items-start"
                            >
                              <div className={`mt-0.5 shrink-0 ${meta.color}`}>
                                <StatusIcon size={16} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs text-slate-700 leading-relaxed break-words">
                                  {n.message}
                                </p>
                                <div className="flex items-center gap-2 mt-1.5">
                                  <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                                  <span className="text-[11px] font-medium text-slate-400 capitalize">
                                    {n.status || 'info'}
                                  </span>
                                  <span className="text-[11px] text-slate-300">•</span>
                                  <span className="text-[11px] text-slate-400 font-mono">
                                    {n.time}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                title="Sign Out"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:border-rose-200 text-slate-600 hover:text-rose-700 text-xs font-bold transition-colors cursor-pointer"
              >
                <LogOut size={15} />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
