import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { PlusCircle, ClipboardList, Award, TrendingUp, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CitizenLayout } from './CitizenLayout';
import { getBadge, PRIORITY_COLORS, STATUS_COLORS, type Complaint } from '../../data/mockData';
import { apiClient } from '../../../api/client';
import { Loader2 } from 'lucide-react';

function ComplaintMiniCard({ complaint }: { complaint: Complaint }) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg border border-border bg-background hover:bg-secondary/30 transition-colors">
      <div className="w-8 h-8 rounded-md bg-secondary flex items-center justify-center flex-shrink-0 text-sm">
        {complaint.category === 'Pothole' ? '🕳️'
          : complaint.category === 'Garbage' ? '🗑️'
          : complaint.category === 'Broken Streetlight' ? '💡'
          : complaint.category === 'Waterlogging' ? '🌊'
          : complaint.category === 'Fallen Tree' ? '🌳'
          : '🚧'}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">{complaint.title}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className={`text-xs px-1.5 py-0.5 rounded-full ${STATUS_COLORS[complaint.status]}`}>
            {complaint.status}
          </span>
          <span className={`text-xs px-1.5 py-0.5 rounded-full ${PRIORITY_COLORS[complaint.priority]}`}>
            {complaint.priority}
          </span>
        </div>
      </div>
      <span className="text-xs text-muted-foreground flex-shrink-0">
        {new Date(complaint.submittedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
      </span>
    </div>
  );
}

export function CitizenDashboard() {
  const navigate = useNavigate();
  const { citizenUser } = useApp();
  const badge = citizenUser ? getBadge(citizenUser.points) : null;

  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    apiClient.get('/complaints/my')
      .then(res => {
        const mapped = res.data.map((c: any) => ({
          id: c.id,
          title: c.title,
          category: c.issue_type,
          priority: c.priority,
          status: c.status || 'Submitted',
          location: c.address || '',
          area: c.city || '',
          city: c.city || '',
          lat: c.latitude || 0,
          lng: c.longitude || 0,
          description: c.description || '',
          imageUrl: '',
          submittedBy: c.citizen_id,
          submittedAt: c.created_at,
          updatedAt: c.updated_at,
          upvotes: 0,
        }));
        setComplaints(mapped);
      })
      .catch(err => console.error(err))
      .finally(() => setIsLoading(false));
  }, []);

  const totalFiled = complaints.length;
  const pending = complaints.filter(c => c.status !== 'Resolved' && (c.status as string) !== 'Rejected').length;
  const resolved = complaints.filter(c => c.status === 'Resolved').length;

  if (isLoading) {
    return (
      <CitizenLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </CitizenLayout>
    );
  }

  return (
    <CitizenLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">
          Welcome back, {citizenUser?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Here's an overview of your civic activity.</p>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <button
          onClick={() => navigate('/citizen/report')}
          className="bg-primary text-primary-foreground rounded-xl p-4 flex flex-col items-center gap-2 hover:opacity-90 transition-opacity"
        >
          <PlusCircle className="w-6 h-6" />
          <span className="text-sm font-medium">Report Issue</span>
        </button>
        <button
          onClick={() => navigate('/citizen/track')}
          className="bg-card border border-border rounded-xl p-4 flex flex-col items-center gap-2 text-foreground hover:bg-secondary/50 transition-colors"
        >
          <ClipboardList className="w-6 h-6 text-primary" />
          <span className="text-sm font-medium">My Complaints</span>
        </button>
        <button
          onClick={() => navigate('/citizen/rewards')}
          className="bg-card border border-border rounded-xl p-4 flex flex-col items-center gap-2 text-foreground hover:bg-secondary/50 transition-colors"
        >
          <Award className="w-6 h-6 text-accent" />
          <span className="text-sm font-medium">Rewards</span>
        </button>
        <div className="bg-accent/10 border border-accent/20 rounded-xl p-4 flex flex-col items-center gap-2">
          <TrendingUp className="w-6 h-6 text-accent" />
          <span className="text-sm font-medium text-accent">{citizenUser?.points} pts</span>
          <span className="text-xs text-muted-foreground">{badge?.icon} {badge?.name}</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertCircle className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Total Filed</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{totalFiled}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-amber-500" />
            <span className="text-xs text-muted-foreground">Pending</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{pending}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            <span className="text-xs text-muted-foreground">Resolved</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{resolved}</p>
        </div>
      </div>

      {/* Recent complaints — full width */}
      <div className="bg-card border border-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-foreground">Recent Complaints</h2>
          <button onClick={() => navigate('/citizen/track')} className="text-xs text-accent hover:underline">
            View all →
          </button>
        </div>
        {complaints.length === 0 ? (
          <div className="text-center py-8">
            <PlusCircle className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground text-sm">No complaints yet. Report your first issue!</p>
            <button onClick={() => navigate('/citizen/report')} className="mt-3 text-sm text-accent hover:underline">
              Report Issue →
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-2">
            {complaints.slice(0, 6).map(c => (
              <ComplaintMiniCard key={c.id} complaint={c} />
            ))}
          </div>
        )}
      </div>
    </CitizenLayout>
  );
}
