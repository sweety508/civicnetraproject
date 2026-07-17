import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { mockComplaints, mockCitizen, type Complaint, type ComplaintStatus, type CitizenUser } from '../data/mockData';

interface AppContextType {
  citizenUser: CitizenUser | null;
  adminLoggedIn: boolean;
  complaints: Complaint[];
  isLight: boolean;
  toggleLight: () => void;
  loginCitizen: (email: string, password: string, name?: string, phone?: string) => boolean;
  loginAdmin: (email: string, password: string) => boolean;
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

  function toggleLight() {
    setIsLight(prev => !prev);
  }

  function isStrongPassword(password: string) {
    return (
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password) &&
      /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>\/?]/.test(password)
    );
  }

  function getNameFromEmail(email: string) {
    const localPart = email.split('@')[0];
    const parts = localPart.replace(/[._]/g, ' ').split(' ').filter(Boolean);
    return parts.length > 0 ? parts.map(w => w[0].toUpperCase() + w.slice(1)).join(' ') : 'Citizen';
  }

  function getAvatarInitials(name: string) {
    const words = name.trim().split(' ').filter(Boolean);
    if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  }

  function loginCitizen(email: string, password: string, name?: string, phone?: string): boolean {
    if (email && email.includes('@') && isStrongPassword(password)) {
      const derivedName = name?.trim() || getNameFromEmail(email);
      setCitizenUser({
        ...mockCitizen,
        name: derivedName,
        email,
        phone: phone || mockCitizen.phone,
        avatar: getAvatarInitials(derivedName),
      });
      return true;
    }
    return false;
  }

  function loginAdmin(email: string, password: string): boolean {
    // Allow any admin email under the civicnetra.gov.in domain if the password is strong
    const adminDomain = /@civicnetra\.gov\.in$/i;
    if (adminDomain.test(email) && isStrongPassword(password)) {
      setAdminLoggedIn(true);
      return true;
    }
    return false;
  }

  function logoutCitizen() { setCitizenUser(null); }
  function logoutAdmin() { setAdminLoggedIn(false); }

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
