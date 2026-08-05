import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { mockComplaints, type Complaint, type ComplaintStatus, type CitizenUser } from '../data/mockData';
import { apiClient } from '../../api/client';

interface AppContextType {
  citizenUser: CitizenUser | null;
  adminLoggedIn: boolean;
  complaints: Complaint[];
  isLight: boolean;
  toggleLight: () => void;
  loginCitizen: (email: string, password: string, name?: string, phone?: string) => Promise<{ success: boolean, error?: string }>;
  loginAdmin: (email: string, password: string) => Promise<boolean>;
  logoutCitizen: () => void;
  logoutAdmin: () => void;
  addComplaint: (complaint: Omit<Complaint, 'id' | 'submittedAt' | 'updatedAt' | 'upvotes' | 'submittedBy'>) => Complaint;
  updateComplaintStatus: (id: string, status: ComplaintStatus) => void;
  getCitizenComplaints: () => Complaint[];
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [citizenUser, setCitizenUser] = useState<CitizenUser | null>(null);
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  const [complaints, setComplaints] = useState<Complaint[]>(mockComplaints);
  const [isLight, setIsLight] = useState(true);

  useEffect(() => {
    if (isLight) {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  }, [isLight]);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      apiClient.get('/me').then(res => {
        const user = res.data;
        if (user.role === 'citizen') {
          setCitizenUser({
            id: user.id,
            name: user.full_name,
            email: user.email,
            phone: user.phone || '',
            avatar: user.full_name.slice(0, 2).toUpperCase(),
            points: user.reward_points || 0,
            badge: user.current_badge || 'Bronze',
            complaintsSubmitted: 0,
            complaintsResolved: 0,
          });
        } else if (user.role === 'admin' || user.role === 'officer') {
          setAdminLoggedIn(true);
        }
      }).catch(err => {
        console.error('Failed to fetch user session', err);
        // Interceptor already handles the 401 token removal and event dispatch, 
        // but we can be safe here too for non-401 errors.
        if (err.response?.status !== 401) {
          localStorage.removeItem('access_token');
        }
      });
    }

    // Listen for unauthorized events dispatched by the Axios interceptor
    const handleUnauthorized = () => {
      setCitizenUser(null);
      setAdminLoggedIn(false);
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);

    return () => {
      window.removeEventListener('auth:unauthorized', handleUnauthorized);
    };
  }, []);

  function toggleLight() {
    setIsLight(prev => !prev);
  }

  async function loginCitizen(email: string, password: string, name?: string, phone?: string): Promise<{ success: boolean, error?: string }> {
    try {
      const cleanEmail = email.trim().toLowerCase();

      if (name && phone) {
        // Register flow
        await apiClient.post('/register', { full_name: name.trim(), email: cleanEmail, phone: phone.trim(), password, role: 'citizen' });
      }

      // Login flow
      const formData = new URLSearchParams();
      formData.append('username', cleanEmail);
      formData.append('password', password);

      const res = await apiClient.post('/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });

      localStorage.setItem('access_token', res.data.access_token);

      // Fetch profile
      const meRes = await apiClient.get('/me');
      const user = meRes.data;

      if (user.role !== 'citizen') {
        localStorage.removeItem('access_token');
        return { success: false };
      }

      setCitizenUser({
        id: user.id,
        name: user.full_name,
        email: user.email,
        phone: user.phone || '',
        avatar: user.full_name.slice(0, 2).toUpperCase(),
        points: user.reward_points || 0,
        badge: user.current_badge || 'Bronze',
        complaintsSubmitted: 0,
        complaintsResolved: 0,
      });
      return { success: true };
    } catch (err: any) {
      console.error('Citizen login failed:', err);
      let errorMsg: string | undefined = undefined;

      if (err.response) {
        if (err.response.status === 409) {
          errorMsg = 'An account with this email already exists. Please sign in.';
        } else if (err.response.status === 401) {
          errorMsg = 'Invalid email or password.';
        }
      }

      return { success: false, error: errorMsg };
    }
  }

  async function loginAdmin(email: string, password: string): Promise<boolean> {
    try {
      const cleanEmail = email.trim().toLowerCase();
      const formData = new URLSearchParams();
      formData.append('username', cleanEmail);
      formData.append('password', password);

      const res = await apiClient.post('/login', formData, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });

      localStorage.setItem('access_token', res.data.access_token);

      // Fetch profile
      const meRes = await apiClient.get('/me');
      const user = meRes.data;

      if (user.role !== 'admin' && user.role !== 'officer') {
        localStorage.removeItem('access_token');
        return false;
      }

      setAdminLoggedIn(true);
      return true;
    } catch (err: any) {
      console.error('Admin login failed:', err);
      return false;
    }
  }

  function logoutCitizen() {
    localStorage.removeItem('access_token');
    setCitizenUser(null);
  }
  function logoutAdmin() {
    localStorage.removeItem('access_token');
    setAdminLoggedIn(false);
  }

  function addComplaint(data: Omit<Complaint, 'id' | 'submittedAt' | 'updatedAt' | 'upvotes' | 'submittedBy'>): Complaint {
    const newComplaint: Complaint = {
      ...data,
      id: `CMP-2024-${String(complaints.length + 1).padStart(3, '0')}`,
      submittedBy: citizenUser?.id || 'USR-001',
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      upvotes: 0,
    };
    setComplaints(prev => [newComplaint, ...prev]);
    if (citizenUser) {
      setCitizenUser(prev => prev ? {
        ...prev,
        points: prev.points + 50,
        complaintsSubmitted: prev.complaintsSubmitted + 1,
      } : null);
    }
    return newComplaint;
  }

  function updateComplaintStatus(id: string, status: ComplaintStatus) {
    setComplaints(prev => prev.map(c =>
      c.id === id ? { ...c, status, updatedAt: new Date().toISOString() } : c
    ));
  }

  function getCitizenComplaints(): Complaint[] {
    return complaints.filter(c => c.submittedBy === (citizenUser?.id || 'USR-001'));
  }

  return (
    <AppContext.Provider value={{
      citizenUser, adminLoggedIn, complaints, isLight, toggleLight,
      loginCitizen, loginAdmin, logoutCitizen, logoutAdmin,
      addComplaint, updateComplaintStatus, getCitizenComplaints,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
