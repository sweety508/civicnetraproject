import { useState } from 'react';
import { Search, Filter, ChevronDown, ChevronUp, MapPin, ThumbsUp, Calendar, User } from 'lucide-react';
import { AdminLayout } from './AdminLayout';
import { useApp } from '../../context/AppContext';
import {
  PRIORITY_COLORS, STATUS_COLORS, STATUS_ORDER,
  type Complaint, type ComplaintStatus, type Priority, type ComplaintCategory
} from '../../data/mockData';

const PRIORITIES: Priority[] = ['Low', 'Medium', 'High', 'Critical'];
const CATEGORIES: ComplaintCategory[] = ['Pothole', 'Garbage', 'Broken Streetlight', 'Waterlogging', 'Fallen Tree', 'Damaged Road'];
const CITIES = ['Bangalore', 'Chennai', 'Hyderabad', 'Mumbai', 'Delhi'];
const CATEGORY_ICONS: Record<ComplaintCategory, string> = {
  'Pothole': '🕳️', 'Garbage': '🗑️', 'Broken Streetlight': '💡', 'Waterlogging': '🌊', 'Fallen Tree': '🌳', 'Damaged Road': '🚧'
};

function ComplaintRow({ complaint, onStatusChange }: { complaint: Complaint; onStatusChange: (id: string, status: ComplaintStatus) => void }) {
  const [expanded, setExpanded] = useState(false);
  const [newStatus, setNewStatus] = useState<ComplaintStatus>(complaint.status);
  const [changing, setChanging] = useState(false);

  function handleStatusSave() {
    setChanging(false);
    if (newStatus !== complaint.status) {
      onStatusChange(complaint.id, newStatus);
    }
  }

  return (
    <div className="border border-border rounded-xl overflow-hidden bg-card mb-3">
      <div className="p-4">
        <div className="flex items-start gap-3">
          <span className="text-xl flex-shrink-0 mt-0.5">{CATEGORY_ICONS[complaint.category]}</span>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <span className="text-xs font-mono text-muted-foreground">{complaint.id}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_COLORS[complaint.status]}`}>{complaint.status}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${PRIORITY_COLORS[complaint.priority]}`}>{complaint.priority}</span>
                </div>
                <p className="font-medium text-foreground text-sm">{complaint.title}</p>
                <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{complaint.city}</span>
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />
                    {new Date(complaint.submittedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </span>
                  <span className="flex items-center gap-1"><ThumbsUp className="w-3 h-3" />{complaint.upvotes}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {changing ? (
                  <div className="flex items-center gap-2">
                    <select
                      value={newStatus}
                      onChange={e => setNewStatus(e.target.value as ComplaintStatus)}
                      className="text-xs px-2 py-1.5 rounded-lg border border-border bg-card outline-none focus:ring-1 focus:ring-ring"
                    >
                      {STATUS_ORDER.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <button onClick={handleStatusSave} className="text-xs bg-accent text-white px-2.5 py-1.5 rounded-lg hover:opacity-90">Save</button>
                    <button onClick={() => setChanging(false)} className="text-xs text-muted-foreground px-2 py-1.5 rounded-lg hover:bg-secondary">Cancel</button>
                  </div>
                ) : (
                  <button
                    onClick={() => setChanging(true)}
                    className="text-xs bg-primary text-primary-foreground px-3 py-1.5 rounded-lg hover:opacity-90 transition-opacity"
                  >
                    Change Status
                  </button>
                )}
                <button onClick={() => setExpanded(!expanded)} className="p-1 text-muted-foreground hover:text-foreground">
                  {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-border bg-secondary/10 p-4 grid md:grid-cols-2 gap-4">
          <div>
            {complaint.imageUrl && (
              <img src={complaint.imageUrl} alt="Issue" className="w-full h-36 object-cover rounded-lg mb-3" />
            )}
            <p className="text-sm text-foreground">{complaint.description}</p>
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Location</p>
              <p className="text-sm text-foreground">{complaint.location}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Category</p>
              <p className="text-sm text-foreground">{complaint.category}</p>
            </div>
            {complaint.assignedTo && (
              <div>
                <p className="text-xs text-muted-foreground mb-0.5">Assigned To</p>
                <div className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-muted-foreground" />
                  <p className="text-sm text-foreground">{complaint.assignedTo}</p>
                </div>
              </div>
            )}
            <div>
              <p className="text-xs text-muted-foreground mb-0.5">Last Updated</p>
              <p className="text-sm text-foreground">
                {new Date(complaint.updatedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
            {!complaint.assignedTo && (
              <div>
                <label className="text-xs text-muted-foreground block mb-1">Assign To</label>
                <input
                  type="text"
                  placeholder="Enter department name"
                  className="w-full px-3 py-1.5 rounded-lg border border-border bg-card text-foreground text-xs outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminComplaints() {
  const { complaints, updateComplaintStatus } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ComplaintStatus | 'All'>('All');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'All'>('All');
  const [cityFilter, setCityFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState<ComplaintCategory | 'All'>('All');
  const [sortBy, setSortBy] = useState<'date' | 'priority' | 'upvotes'>('date');

  const PRIORITY_ORDER: Record<Priority, number> = { 'Critical': 0, 'High': 1, 'Medium': 2, 'Low': 3 };

  const filtered = complaints
    .filter(c => {
      const matchSearch = c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.id.toLowerCase().includes(search.toLowerCase()) ||
        c.location.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchPriority = priorityFilter === 'All' || c.priority === priorityFilter;
      const matchCity = cityFilter === 'All' || c.city === cityFilter;
      const matchCategory = categoryFilter === 'All' || c.category === categoryFilter;
      return matchSearch && matchStatus && matchPriority && matchCity && matchCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'priority') return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      if (sortBy === 'upvotes') return b.upvotes - a.upvotes;
      return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
    });

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Complaint Management</h1>
        <p className="text-muted-foreground text-sm mt-1">Review, filter, and manage all citizen complaints.</p>
      </div>

      {/* Summary counts */}
      <div className="grid grid-cols-5 gap-3 mb-5">
        {STATUS_ORDER.map(s => {
          const count = complaints.filter(c => c.status === s).length;
          return (
            <button
              key={s}
              onClick={() => setStatusFilter(statusFilter === s ? 'All' : s)}
              className={`text-center p-3 rounded-xl border transition-all ${statusFilter === s ? 'border-accent bg-accent/10' : 'border-border bg-card hover:bg-secondary/50'}`}
            >
              <p className="text-xl font-bold text-foreground">{count}</p>
              <p className="text-xs text-muted-foreground mt-0.5 leading-tight">{s}</p>
            </button>
          );
        })}
      </div>

      {/* Filters bar */}
      <div className="bg-card border border-border rounded-xl p-4 mb-5">
        <div className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by title, ID, or location..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg border border-border bg-input-background text-foreground text-sm outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <select value={cityFilter} onChange={e => setCityFilter(e.target.value)} className="px-3 py-2 rounded-lg border border-border bg-input-background text-foreground text-sm outline-none">
            <option value="All">All Cities</option>
            {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value as any)} className="px-3 py-2 rounded-lg border border-border bg-input-background text-foreground text-sm outline-none">
            <option value="All">All Priorities</option>
            {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value as any)} className="px-3 py-2 rounded-lg border border-border bg-input-background text-foreground text-sm outline-none">
            <option value="All">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={sortBy} onChange={e => setSortBy(e.target.value as any)} className="px-3 py-2 rounded-lg border border-border bg-input-background text-foreground text-sm outline-none">
            <option value="date">Sort: Date</option>
            <option value="priority">Sort: Priority</option>
            <option value="upvotes">Sort: Upvotes</option>
          </select>
        </div>
        <div className="flex items-center gap-2 mt-2">
          <Filter className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">Showing {filtered.length} of {complaints.length} complaints</span>
        </div>
      </div>

      {/* Complaints list */}
      <div>
        {filtered.length === 0 ? (
          <div className="bg-card border border-border rounded-xl p-12 text-center">
            <p className="text-muted-foreground">No complaints match your current filters.</p>
          </div>
        ) : (
          filtered.map(c => (
            <ComplaintRow key={c.id} complaint={c} onStatusChange={updateComplaintStatus} />
          ))
        )}
      </div>
    </AdminLayout>
  );
}
