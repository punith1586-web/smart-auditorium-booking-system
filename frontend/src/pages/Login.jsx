import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2,
  CalendarDays,
  MessageSquare,
  BarChart3,
  User,
  ShieldCheck,
  Phone,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  XCircle,
  Sparkles,
  ArrowRight,
  Users,
  Monitor,
  Volume2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const [role, setRole] = useState('user'); // 'user' | 'admin'
  const [mode, setMode] = useState('signin'); // 'signin' | 'register' (for Organizer)
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({
    fullName: '',
    username: '',
    phoneNumber: '',
    password: '',
  });

  const handleRoleSwitch = (nextRole) => {
    setRole(nextRole);
    setError('');
    if (nextRole === 'admin') {
      setMode('signin');
    }
    setForm({ fullName: '', username: '', phoneNumber: '', password: '' });
  };

  const handleModeSwitch = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      let authedUser;
      if (role === 'user' && mode === 'register') {
        authedUser = await register({
          fullName: form.fullName,
          username: form.username,
          phoneNumber: form.phoneNumber,
          password: form.password,
        });
      } else {
        authedUser = await login({
          username: form.username,
          password: form.password,
          role,
        });
      }
      navigate(authedUser.role === 'admin' ? '/admin' : '/', { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.error || 'Unable to connect to the authentication server.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const features = [
    {
      icon: CalendarDays,
      title: 'Interactive Monthly Calendar',
      desc: 'Live day-by-day availability dots, capacity meters, and smart slot filtering.',
    },
    {
      icon: MessageSquare,
      title: 'Automated WhatsApp Alerts',
      desc: 'Instant Twilio notifications for booking submissions, approvals, and overrides.',
    },
    {
      icon: BarChart3,
      title: 'Executive Admin Analytics',
      desc: 'Real-time utilization forecasts, status breakdowns, and approval workflows.',
    },
  ];

  return (
    <div className="min-h-screen flex bg-ambient-mesh">
      {/* Left Brand Showcase Panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white p-9 xl:p-11 flex-col justify-between">
        <div className="absolute inset-0 hero-dot-grid opacity-30 pointer-events-none" />
        <div className="absolute -top-28 -right-28 w-96 h-96 rounded-full bg-violet-500/25 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-cyan-500/15 blur-3xl pointer-events-none" />

        {/* Top Brand */}
        <div className="relative z-10 flex items-center gap-3.5">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30 ring-1 ring-white/20">
            <Building2 size={24} />
          </div>
          <div>
            <p className="text-xl font-extrabold tracking-tight leading-tight">
              Smart Auditorium
            </p>
            <p className="text-xs font-medium text-indigo-200/80 tracking-wide">
              Grand Hall Suite
            </p>
          </div>
        </div>

        {/* Center Pitch */}
        <div className="relative z-10 max-w-lg my-6">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 backdrop-blur-md text-[11px] font-bold uppercase tracking-widest text-indigo-200 mb-4">
            <Sparkles size={12} className="text-indigo-300" />
            Secure Access Portal
          </span>
          <h1 className="text-3xl xl:text-[2.75rem] font-extrabold tracking-tight leading-[1.1]">
            Smart Auditorium Scheduling,{' '}
            <span className="bg-gradient-to-r from-indigo-300 via-violet-200 to-cyan-200 bg-clip-text text-transparent">
              Reimagined.
            </span>
          </h1>
          <p className="mt-3 text-sm text-slate-300 leading-relaxed">
            Sign in as an Organizer to reserve time slots effortlessly, or as an Administrator
            to review requests, trigger overrides, and track hall utilization.
          </p>

          <div className="mt-6 space-y-3">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/[0.06] border border-white/10 backdrop-blur-md"
                >
                  <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-200 border border-indigo-400/20 shrink-0">
                    <Icon size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{feat.title}</h3>
                    <p className="text-xs text-slate-300/90 mt-0.5 leading-relaxed">
                      {feat.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Venue Specs */}
        <div className="relative z-10 flex flex-wrap items-center gap-5 pt-6 border-t border-white/10 text-xs font-semibold text-indigo-200/80">
          <span className="inline-flex items-center gap-1.5">
            <Users size={14} className="text-indigo-300" /> 450 Seats
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Monitor size={14} className="text-indigo-300" /> 4K Laser AV
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Volume2 size={14} className="text-indigo-300" /> Dolby Audio
          </span>
        </div>
      </div>

      {/* Right Auth Card Panel */}
      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-6 sm:p-10">
        {/* Mobile Brand Header */}
        <div className="flex lg:hidden items-center gap-3 mb-7">
          <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md shadow-indigo-500/25">
            <Building2 size={22} />
          </div>
          <div>
            <p className="text-lg font-extrabold tracking-tight text-slate-900">
              Smart Auditorium
            </p>
            <p className="text-[11px] font-medium text-slate-500">Grand Hall Suite</p>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-md bg-white rounded-3xl shadow-2xl shadow-slate-900/8 border border-slate-200/80 p-7 sm:p-8"
        >
          {/* Heading */}
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {role === 'admin'
                ? 'Administrator Sign In'
                : mode === 'register'
                ? 'Create Organizer Account'
                : 'Welcome Back'}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {role === 'admin'
                ? 'Access approvals, overrides, and live analytics.'
                : mode === 'register'
                ? 'Register once for faster bookings and instant alerts.'
                : 'Sign in to check availability and reserve auditorium slots.'}
            </p>
          </div>

          {/* Role Switcher */}
          <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-2xl border border-slate-200/70 mb-6">
            {[
              { id: 'user', label: 'Organizer', icon: User },
              { id: 'admin', label: 'Administrator', icon: ShieldCheck },
            ].map((item) => {
              const Icon = item.icon;
              const active = role === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleRoleSwitch(item.id)}
                  className={`relative py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    active ? 'text-indigo-700' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="loginRolePill"
                      transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                      className="absolute inset-0 bg-white rounded-xl shadow-sm ring-1 ring-slate-200/70"
                    />
                  )}
                  <Icon size={15} className="relative z-10" />
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Organizer Sign In / Create Account Tabs */}
          {role === 'user' && (
            <div className="flex items-center gap-5 border-b border-slate-100 mb-5">
              {[
                { id: 'signin', label: 'Sign In' },
                { id: 'register', label: 'Create Account' },
              ].map((tab) => {
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleModeSwitch(tab.id)}
                    className={`relative pb-2.5 text-sm font-bold transition-colors cursor-pointer ${
                      active ? 'text-indigo-600' : 'text-slate-400 hover:text-slate-700'
                    }`}
                  >
                    {tab.label}
                    {active && (
                      <motion.span
                        layoutId="loginModeUnderline"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {/* Error Banner */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className="mb-4 flex items-center gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold"
              >
                <XCircle size={16} className="shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {role === 'user' && mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      required
                      disabled={submitting}
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      placeholder="e.g., Priya Sharma"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 outline-none transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    WhatsApp / Phone Number
                  </label>
                  <div className="relative">
                    <Phone
                      size={16}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="tel"
                      disabled={submitting}
                      value={form.phoneNumber}
                      onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 outline-none transition"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Username
              </label>
              <div className="relative">
                {role === 'admin' ? (
                  <ShieldCheck
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                ) : (
                  <User
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                )}
                <input
                  type="text"
                  required
                  disabled={submitting}
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  placeholder={role === 'admin' ? 'Enter admin username' : 'Enter your username'}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type={showPass ? 'text' : 'password'}
                  required
                  disabled={submitting}
                  minLength={role === 'user' && mode === 'register' ? 6 : undefined}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder={
                    role === 'user' && mode === 'register' ? 'At least 6 characters' : '••••••••'
                  }
                  className="w-full pl-10 pr-11 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-indigo-500/25 focus:border-indigo-500 outline-none transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition cursor-pointer"
                >
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 mt-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white rounded-xl text-sm font-bold transition shadow-md shadow-indigo-500/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  {mode === 'register' && role === 'user'
                    ? 'Creating account...'
                    : 'Signing in...'}
                </>
              ) : (
                <>
                  {role === 'admin'
                    ? 'Sign In to Admin Portal'
                    : mode === 'register'
                    ? 'Create Account & Continue'
                    : 'Sign In to Bookings'}
                  <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          {/* Footer Helper */}
          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            {role === 'admin' ? (
              <p className="text-xs font-medium text-slate-400">
                Administrator credentials are configured via server environment variables.
              </p>
            ) : mode === 'signin' ? (
              <button
                type="button"
                onClick={() => handleModeSwitch('register')}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-700 transition cursor-pointer"
              >
                New here? Create an organizer account
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleModeSwitch('signin')}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-700 transition cursor-pointer"
              >
                Already have an account? Sign in
              </button>
            )}
          </div>
        </motion.div>

        <p className="mt-6 text-xs text-slate-400 font-medium text-center">
          Protected with hashed passwords & session tokens · Smart Auditorium Suite
        </p>
      </div>
    </div>
  );
};

export default Login;
