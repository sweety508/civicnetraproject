import { useNavigate } from 'react-router';
import { useEffect, useState } from 'react';
import {
  BarChart, Bar,
  XAxis, YAxis, Tooltip, ResponsiveContainer
} from 'recharts';
import { AlertTriangle, CheckCircle2, Clock, TrendingUp, ArrowRight, MapPin } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { PRIORITY_COLORS, STATUS_COLORS } from '../../data/mockData';
import { apiClient } from '../../../api/client';
import { Loader2 } from 'lucide-react';

function StatCard({ label, value, sub, icon: Icon, color }: {
  label: string; value: string | number; sub?: string; icon: any; color: string
}) {
  return (
    <div className="bg-card border border-border rounded-xl p-5">
      <div className="flex items-start justify-between mb-3">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <p className="text-2xl font-bold text-foreground">{value}</p>
      <p className="text-sm text-muted-foreground mt-0.5">{label}</p>
      {sub && <p className="text-xs text-accent mt-1">{sub}</p>}
    </div>
  );
}

export function AdminDashboard() {
  const navigate = useNavigate();
  
  const [stats, setStats] = useState<any>(null);
  const [complaints, setComplaints] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiClient.get('/admin/dashboard'),
      apiClient.get('/admin/complaints')
    ])
    .then(([dashboardRes, complaintsRes]) => {
      setStats(dashboardRes.data);
      setComplaints(complaintsRes.data);
    })
    .catch(console.error)
    .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  const recentComplaints = complaints.slice(0, 5);
  const totalComplaints = stats?.total_complaints || 0;
  
  // Compute chart data from complaints list
  const categoryCounts: Record<string, number> = {};
  const cityCounts: Record<string, number> = {};
  
  complaints.forEach(c => {
    categoryCounts[c.issue_type] = (categoryCounts[c.issue_type] || 0) + 1;
    if (c.city) {
      cityCounts[c.city] = (cityCounts[c.city] || 0) + 1;
    }
  });

  const complaintsByCategory = Object.entries(categoryCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const cityBreakdown = Object.entries(cityCounts)
    .map(([city, count]) => ({ city, count }))
    .sort((a, b) => b.count - a.count);

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">City-wide infrastructure complaint overview — June 2024</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Complaints" value={stats?.total_complaints || 0} icon={ClipboardListIcon} color="bg-blue-50 text-blue-600" />
        <StatCard label="Resolved" value={stats?.resolved_complaints || 0} icon={CheckCircle2} color="bg-green-50 text-green-600" />
        <StatCard label="Critical Pending" value={complaints.filter(c => c.priority === 'High' && c.status === 'Submitted').length} icon={AlertTriangle} color="bg-red-50 text-red-600" sub="Needs immediate action" />
        <StatCard label="Total Users" value={stats?.total_users || 0} icon={Clock} color="bg-amber-50 text-amber-600" />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {/* Category breakdown */}
        <div className="bg-card border border-border rounded-xl p-5">
          <h2 className="font-semibold text-foreground mb-4">Complaints by Category</h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={complaintsByCategory} layout="vertical" barSize={10}>
              <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} width={130} />
              <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }} />
              <Bar dataKey="count" name="Count" fill="var(--chart-1)" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent complaints */}
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-foreground">Recent Complaints</h2>
            <button onClick={() => navigate('/admin/complaints')} className="text-xs text-accent hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-3">
            {recentComplaints.map(c => (
              <div key={c.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-secondary/30 transition-colors">
                <span className="text-lg flex-shrink-0">
                  {c.issue_type === 'Pothole' ? '🕳️' : c.issue_type === 'Garbage' ? '🗑️' : c.issue_type === 'Broken Streetlight' ? '💡' : c.issue_type === 'Waterlogging' ? '🌊' : c.issue_type === 'Fallen Tree' ? '🌳' : '🚧'}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground truncate">{c.title}</p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                    <MapPin className="w-3 h-3" /> {c.city}
                  </div>
                </div>
                <div className="flex flex-col gap-1 items-end flex-shrink-0">
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${STATUS_COLORS[c.status as keyof typeof STATUS_COLORS] || 'bg-gray-100 text-gray-800'}`}>{c.status}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${PRIORITY_COLORS[c.priority as keyof typeof PRIORITY_COLORS] || 'bg-gray-100 text-gray-800'}`}>{c.priority}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* City breakdown */}
      <div className="bg-card border border-border rounded-xl p-5">
        <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-accent" /> Complaints by City
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {cityBreakdown.map((city, i) => (
            <div key={i} className="text-center p-4 bg-secondary/30 rounded-xl">
              <p className="text-2xl font-bold text-primary">{city.count}</p>
              <p className="text-sm text-foreground mt-1">{city.city}</p>
              <div className="mt-2 h-1.5 bg-border rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent rounded-full"
                  style={{ width: `${totalComplaints > 0 ? (city.count / totalComplaints) * 100 : 0}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {totalComplaints > 0 ? Math.round((city.count / totalComplaints) * 100) : 0}%
              </p>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}

function ClipboardListIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  );
}
