import { ReactNode, useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router';
import { Eye, Home, PlusCircle, ClipboardList, Award, LogOut, Bell } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { toast } from 'sonner';
import { getBadge } from '../../data/mockData';
import { StreetlightToggle } from '../StreetlightToggle';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '../ui/dropdown-menu';
import { apiClient } from '../../../api/client';
import { Loader2 } from 'lucide-react';

interface CitizenLayoutProps { children: ReactNode }

export function CitizenLayout({ children }: CitizenLayoutProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { citizenUser, logoutCitizen } = useApp();

  const navItems = [
    { icon: Home,          label: 'Dashboard',     path: '/citizen/dashboard' },
    { icon: PlusCircle,    label: 'Report Issue',  path: '/citizen/report' },
    { icon: ClipboardList, label: 'My Complaints', path: '/citizen/track' },
    { icon: Award,         label: 'Rewards',       path: '/citizen/rewards' },
  ];

  const badge = citizenUser ? getBadge(citizenUser.points) : null;

  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoadingNotifs, setIsLoadingNotifs] = useState(false);

  useEffect(() => {
    if (citizenUser) {
      fetchNotifications();
    }
  }, [citizenUser]);

  const fetchNotifications = async () => {
    setIsLoadingNotifs(true);
    try {
      const res = await apiClient.get('/notifications');
      setNotifications(res.data);
      setUnreadCount(res.data.filter((n: any) => !n.is_read).length);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingNotifs(false);
    }
  };

  const markAllRead = async () => {
    if (unreadCount === 0) return;
    try {
      await apiClient.patch('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, is_read: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="bg-primary text-primary-foreground sticky top-0 z-40 shadow-md">
        <div className="max-w-7xl mx-auto px-4 flex items-center h-14 gap-3">

          {/* Logo */}
          <button
            onClick={() => navigate('/citizen/dashboard')}
            className="flex items-center gap-2 flex-shrink-0 mr-2"
          >
            <div className="w-7 h-7 rounded-md bg-accent flex items-center justify-center">
              <Eye className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-sm hidden sm:block">CivicNetra</span>
          </button>

          {/* Nav links */}
          <nav className="flex items-center gap-1 flex-1 overflow-x-auto">
            {navItems.map(item => {
              const active = location.pathname === item.path;
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0 ${
                    active
                      ? 'bg-white/15 text-white'
                      : 'text-primary-foreground/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <item.icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2 flex-shrink-0 ml-auto">
            {citizenUser && (
              <div className="hidden md:flex items-center gap-1.5 bg-white/10 rounded-full px-3 py-1 text-xs font-semibold">
                <span className="text-accent">{citizenUser.points}</span>
                <span className="text-primary-foreground/60">pts</span>
                <span>{badge?.icon}</span>
              </div>
            )}
            <DropdownMenu onOpenChange={(open) => open && markAllRead()}>
              <DropdownMenuTrigger asChild>
                <button className="relative p-1.5 rounded-lg hover:bg-white/10 transition-colors">
                  <Bell className="w-4 h-4 text-primary-foreground/70" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-destructive" />
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-80 max-h-96 overflow-y-auto">
                <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {isLoadingNotifs ? (
                  <div className="flex justify-center py-4">
                    <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="px-4 py-3 text-sm text-muted-foreground text-center">
                    No notifications
                  </div>
                ) : (
                  notifications.map(n => (
                    <DropdownMenuItem key={n.id} className="text-sm text-foreground/90">
                      <div className="flex flex-col gap-1">
                        <span className="font-medium">{n.title}</span>
                        <span className="text-muted-foreground">{n.message}</span>
                      </div>
                    </DropdownMenuItem>
                  ))
                )}
                <DropdownMenuSeparator />
                <div className="px-2 py-2 text-xs text-muted-foreground text-center">
                  Tap a notification to view details in the dashboard.
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
            {citizenUser && (
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-accent flex items-center justify-center text-xs font-bold text-white">
                  {citizenUser.avatar}
                </div>
                <span className="text-xs font-medium hidden lg:block">{citizenUser.name.split(' ')[0]}</span>
                <button
                  onClick={() => { logoutCitizen(); toast.success('Logged out'); navigate('/'); }}
                  title="Logout"
                  className="p-1.5 rounded-lg text-primary-foreground/50 hover:text-primary-foreground hover:bg-white/10 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            {/* ── City scene toggle — right end ── */}
            <StreetlightToggle size={24} compact />
          </div>
        </div>
      </header>

      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        {children}
      </main>
    </div>
  );
}
