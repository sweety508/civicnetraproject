import { useNavigate } from 'react-router';
import { ArrowRight, Eye } from 'lucide-react';
import { StreetlightToggle } from './StreetlightToggle';
import { useApp } from '../context/AppContext';

export function Landing() {
  const navigate = useNavigate();
  const { isLight } = useApp();

  const citizenFeatures = [
    { label: 'AI Detection' },
    { label: 'GPS Tracking' },
    { label: 'Rewards' },
  ];

  const adminFeatures = [
    { label: 'Complaint Management' },
    { label: 'Hotspot Maps' },
    { label: 'Analytics' },
  ];

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 relative overflow-hidden transition-colors duration-700"
      style={{
        background: isLight
          ? 'linear-gradient(135deg, #f0f9ff 0%, #f8fafc 50%, #f0fdf4 100%)'
          : 'linear-gradient(135deg, #0f172a 0%, #111827 50%, #0f172a 100%)',
      }}
    >
      {/* Subtle blobs */}
      <div className="absolute top-0 right-0 w-80 h-80 rounded-full opacity-20 pointer-events-none"
        style={{
          background: isLight
            ? 'radial-gradient(circle, #bfdbfe 0%, transparent 70%)'
            : 'radial-gradient(circle, #1e3a5f 0%, transparent 70%)',
          transition: 'background 0.7s ease',
        }}
      />
      <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full opacity-15 pointer-events-none"
        style={{
          background: isLight
            ? 'radial-gradient(circle, #bbf7d0 0%, transparent 70%)'
            : 'radial-gradient(circle, #0e9f8e20 0%, transparent 70%)',
          transition: 'background 0.7s ease',
        }}
      />

      {/* ── City scene toggle — top-right ── */}
      <div className="absolute top-4 right-5 z-50">
        <StreetlightToggle size={44} compact />
      </div>

      {/* ── Heading ── */}
      <div className="w-full max-w-3xl text-center mb-10 mt-6">
        <h1
          className="text-4xl md:text-5xl font-bold mb-4 transition-colors duration-700"
          style={{ color: isLight ? '#0f1729' : '#f1f5f9' }}
        >
          Welcome to CivicNetra
        </h1>
        <p
          className="text-base md:text-lg transition-colors duration-700"
          style={{ color: isLight ? '#64748b' : '#94a3b8' }}
        >
          Report public infrastructure issues with AI-powered detection.<br className="hidden md:block" />
          Choose your role to get started.
        </p>
      </div>

      {/* ── Portal cards ── */}
      <div className="w-full max-w-3xl grid md:grid-cols-2 gap-6">

        {/* Citizen Portal */}
        <div
          className="rounded-2xl p-7 flex flex-col gap-5 cursor-pointer group transition-all duration-300 hover:-translate-y-1"
          style={{
            background: isLight ? '#ffffff' : '#1e293b',
            boxShadow: isLight ? '0 4px 24px rgba(0,0,0,0.08)' : '0 4px 24px rgba(0,0,0,0.4)',
            border: isLight ? '1px solid rgba(0,0,0,0.06)' : '1px solid rgba(255,255,255,0.06)',
          }}
          onClick={() => navigate('/citizen/login')}
        >
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #0d9488 0%, #06b6d4 100%)' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-2 transition-colors duration-700"
              style={{ color: isLight ? '#0f172a' : '#f1f5f9' }}>
              Citizen Portal
            </h2>
            <p className="text-sm leading-relaxed transition-colors duration-700"
              style={{ color: isLight ? '#64748b' : '#94a3b8' }}>
              Report infrastructure issues like potholes, garbage, broken lights. Track your complaints and earn rewards.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {citizenFeatures.map(f => (
              <span key={f.label} className="text-xs font-medium px-2.5 py-1 rounded-full"
                style={{ background: isLight ? '#ccfbf1' : '#134e4a', color: isLight ? '#0f766e' : '#5eead4' }}>
                {f.label}
              </span>
            ))}
          </div>

          <button
            className="flex items-center gap-1.5 text-sm font-semibold group-hover:gap-3 transition-all duration-200 self-start"
            style={{ color: '#0d9488' }}
            onClick={e => { e.stopPropagation(); navigate('/citizen/login'); }}
          >
            Continue as Citizen <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Admin Dashboard */}
        <div
          className="rounded-2xl p-7 flex flex-col gap-5 cursor-pointer group transition-all duration-300 hover:-translate-y-1"
          style={{
            background: isLight ? '#ffffff' : '#1e293b',
            boxShadow: isLight ? '0 4px 24px rgba(0,0,0,0.08)' : '0 4px 24px rgba(0,0,0,0.4)',
            border: isLight ? '1px solid rgba(0,0,0,0.06)' : '1px solid rgba(255,255,255,0.06)',
          }}
          onClick={() => navigate('/admin/login')}
        >
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #7c3aed 0%, #6366f1 100%)' }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
            </svg>
          </div>

          <div>
            <h2 className="text-xl font-bold mb-2 transition-colors duration-700"
              style={{ color: isLight ? '#0f172a' : '#f1f5f9' }}>
              Admin Dashboard
            </h2>
            <p className="text-sm leading-relaxed transition-colors duration-700"
              style={{ color: isLight ? '#64748b' : '#94a3b8' }}>
              Manage complaints, verify issues, assign to authorities, and monitor city-wide infrastructure problems.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {adminFeatures.map(f => (
              <span key={f.label} className="text-xs font-medium px-2.5 py-1 rounded-full"
                style={{ background: isLight ? '#ede9fe' : '#2e1065', color: isLight ? '#6d28d9' : '#c4b5fd' }}>
                {f.label}
              </span>
            ))}
          </div>

          <button
            className="flex items-center gap-1.5 text-sm font-semibold group-hover:gap-3 transition-all duration-200 self-start"
            style={{ color: '#7c3aed' }}
            onClick={e => { e.stopPropagation(); navigate('/admin/login'); }}
          >
            Continue as Admin <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <p className="mt-10 text-xs transition-colors duration-700"
        style={{ color: isLight ? '#94a3b8' : '#475569' }}>
        © 2024 CivicNetra · AI-Powered Smart City Platform
      </p>
    </div>
  );
}
