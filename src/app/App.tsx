import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import { Toaster } from './components/ui/sonner';
import { AppProvider, useApp } from './context/AppContext';
import { Landing } from './components/Landing';
import { CitizenLogin } from './components/citizen/CitizenLogin';
import { CitizenDashboard } from './components/citizen/CitizenDashboard';
import { ReportIssue } from './components/citizen/ReportIssue';
import { TrackComplaints } from './components/citizen/TrackComplaints';
import { CitizenRewards } from './components/citizen/CitizenRewards';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AdminComplaints } from './components/admin/AdminComplaints';
import { AdminMap } from './components/admin/AdminMap';
import { AdminSettings } from './components/admin/AdminSettings';

function CitizenGuard({ children }: { children: React.ReactNode }) {
  const { citizenUser } = useApp();
  return citizenUser ? <>{children}</> : <Navigate to="/citizen/login" replace />;
}

function AdminGuard({ children }: { children: React.ReactNode }) {
  const { adminLoggedIn } = useApp();
  return adminLoggedIn ? <>{children}</> : <Navigate to="/admin/login" replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />

      {/* Citizen routes */}
      <Route path="/citizen/login" element={<CitizenLogin />} />
      <Route path="/citizen/dashboard" element={<CitizenGuard><CitizenDashboard /></CitizenGuard>} />
      <Route path="/citizen/report" element={<CitizenGuard><ReportIssue /></CitizenGuard>} />
      <Route path="/citizen/track" element={<CitizenGuard><TrackComplaints /></CitizenGuard>} />
      <Route path="/citizen/rewards" element={<CitizenGuard><CitizenRewards /></CitizenGuard>} />

      {/* Admin routes */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/dashboard" element={<AdminGuard><AdminDashboard /></AdminGuard>} />
      <Route path="/admin/complaints" element={<AdminGuard><AdminComplaints /></AdminGuard>} />
      <Route path="/admin/map" element={<AdminGuard><AdminMap /></AdminGuard>} />
      <Route path="/admin/settings" element={<AdminGuard><AdminSettings /></AdminGuard>} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AppProvider>
      {/* MARKER-MAKE-KIT-INVOKED */}
      <BrowserRouter>
        <AppRoutes />
        <Toaster />
      </BrowserRouter>
    </AppProvider>
  );
}
