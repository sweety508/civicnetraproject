import { useState, useEffect } from 'react';
import { Search, Filter, MapPin, Clock, ChevronDown, ChevronUp } from 'lucide-react';
import { CitizenLayout } from './CitizenLayout';
import { PRIORITY_COLORS, STATUS_COLORS, STATUS_ORDER, type Complaint, type ComplaintStatus } from '../../data/mockData';
import { apiClient } from '../../../api/client';
import { Loader2 } from 'lucide-react';

function StatusTimeline({ current }: { current: ComplaintStatus }) {
  const currentIdx = STATUS_ORDER.indexOf(current);
  return (
    <div className="flex items-center gap-1 mt-3">
      {STATUS_ORDER.map((s, i) => {
        const done = i <= currentIdx;
        return (
          <div key={s} className="flex items-center gap-1 flex-1">
            <div className="flex flex-col items-center flex-1">
              <div className={`w-3 h-3 rounded-full flex-shrink-0 ${done ? 'bg-accent' : 'bg-border'}`} />
              <p className="text-xs text-muted-foreground mt-1 text-center leading-none hidden md:block" style={{ fontSize: '9px' }}>
                {s.replace(' ', '\n')}
              </p>
            </div>
            {i < STATUS_ORDER.length - 1 && (
              <div className={`h-0.5 flex-1 mb-4 ${done && i < currentIdx ? 'bg-accent' : 'bg-border'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function ComplaintCard({ complaint }: { complaint: Complaint }) {
  const [expanded, setExpanded] = useState(false);
  const [images, setImages] = useState<string[]>([]);
  const [hasFetchedImages, setHasFetchedImages] = useState(false);

  useEffect(() => {
    if (expanded && !hasFetchedImages) {
      apiClient.get(`/complaints/${complaint.id}/images`)
        .then(res => {
          if (res.data && res.data.length > 0) {
            setImages(res.data.map((img: any) => img.image_url));
          }
        })
        .catch(err => console.error('Failed to fetch images', err))
        .finally(() => setHasFetchedImages(true));
    }
  }, [expanded, hasFetchedImages, complaint.id]);

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden hover:shadow-sm transition-shadow">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="text-xs font-mono text-muted-foreground">{(complaint as any).complaintNumber || complaint.id.slice(0,8)}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[complaint.status]}`}>
                {complaint.status}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${PRIORITY_COLORS[complaint.priority]}`}>
                {complaint.priority}
              </span>
            </div>
            <h3 className="font-medium text-foreground mb-1">{complaint.title}</h3>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="w-3 h-3" /> {complaint.location}
            </div>
          </div>
          <div className="flex flex-col items-end gap-2 flex-shrink-0">
            <span className="text-xl">
              {complaint.category === 'Pothole' ? '🕳️'
                : complaint.category === 'Garbage' ? '🗑️'
                : complaint.category === 'Broken Streetlight' ? '💡'
                : complaint.category === 'Waterlogging' ? '🌊'
                : complaint.category === 'Fallen Tree' ? '🌳'
                : '🚧'}
            </span>
            <button onClick={() => setExpanded(!expanded)} className="text-muted-foreground hover:text-foreground">
              {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>
        <StatusTimeline current={complaint.status} />
      </div>

      {expanded && (
        <div className="border-t border-border px-5 py-4 bg-secondary/20">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Description</p>
              <p className="text-sm text-foreground">{complaint.description}</p>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-3.5 h-3.5 text-muted-foreground" />
                <span className="text-muted-foreground">Submitted:</span>
                <span className="text-foreground">
                  {new Date(complaint.submittedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </div>
              {complaint.assignedTo && (
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-muted-foreground">Assigned to:</span>
                  <span className="text-foreground">{complaint.assignedTo}</span>
                </div>
              )}
              <div className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground">Upvotes:</span>
                <span className="text-foreground">{complaint.upvotes} 👍</span>
              </div>
            </div>
          </div>
          {images.length > 0 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((url, i) => (
                <img key={i} src={`http://127.0.0.1:8000${url}`} alt="Issue" className="w-full h-32 object-cover rounded-lg flex-shrink-0" />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function TrackComplaints() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | 'All'>('All');
  
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    apiClient.get('/complaints/my')
      .then(res => {
        const mapped = res.data.map((c: any) => ({
          id: c.id,
          complaintNumber: c.complaint_number,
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
          imageUrl: '', // We don't fetch images here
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

  const filtered = complaints.filter(c => {
    const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.location.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'All' || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <CitizenLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">My Complaints</h1>
        <p className="text-muted-foreground text-sm mt-1">Track the status of your submitted complaints.</p>
      </div>

      {/* Filters */}
      {isLoading ? (
        <div className="flex items-center justify-center min-h-[30vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search complaints..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-border bg-card text-foreground text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as any)}
            className="pl-9 pr-8 py-2.5 rounded-lg border border-border bg-card text-foreground text-sm outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="All">All Status</option>
            {STATUS_ORDER.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Status summary */}
      <div className="grid grid-cols-5 gap-2 mb-5">
        {STATUS_ORDER.map(s => {
          const count = complaints.filter(c => c.status === s).length;
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(statusFilter === s ? 'All' : s)}
              className={`text-center p-3 rounded-lg border transition-colors ${statusFilter === s ? 'border-accent bg-accent/5' : 'border-border bg-card hover:bg-secondary/50'}`}
            >
              <p className="text-lg font-bold text-foreground">{count}</p>
              <p className="text-xs text-muted-foreground leading-tight mt-0.5">{s}</p>
            </button>
          );
        })}
      </div>

      {/* Complaints list */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-12 text-center">
            <p className="text-muted-foreground">No complaints found matching your filters.</p>
          </div>
        ) : (
          filtered.map(c => <ComplaintCard key={c.id} complaint={c} />)
        )}
      </div>
        </>
      )}
    </CitizenLayout>
  );
}
