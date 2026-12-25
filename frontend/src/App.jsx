import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Admin from './pages/Admin';
import Login from './pages/Login';

const LoadingScreen = () => (
  <div className="min-h-screen bg-ambient-mesh flex flex-col items-center justify-center gap-3 text-slate-500">
    <Loader2 size={28} className="animate-spin text-indigo-600" />
    <p className="text-sm font-semibold">Checking session...</p>
  </div>
);

const ProtectedLayout = ({ children }) => {
  const { user, authLoading } = useAuth();
  if (authLoading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-ambient-mesh font-sans text-slate-900 flex flex-col">
      <Navbar />
      <main className="flex-1 w-full max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
      <footer className="border-t border-slate-200/70 bg-white/50 backdrop-blur-sm mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p className="font-medium">
            Smart Auditorium Booking System · Grand Hall Management Suite
          </p>
          <p className="font-mono text-slate-400">
            React · Tailwind CSS · Flask · SQLite · Twilio
          </p>
        </div>
      </footer>
    </div>
  );
};

const LoginRoute = () => {
  const { user, authLoading } = useAuth();
  if (authLoading) return <LoadingScreen />;
  if (user) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />;
  }
  return <Login />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginRoute />} />
          <Route
            path="/"
            element={
              <ProtectedLayout>
                <Home />
              </ProtectedLayout>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedLayout>
                <Admin />
              </ProtectedLayout>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
