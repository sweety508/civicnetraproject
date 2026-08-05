import { useState, useEffect } from 'react';
import { AdminLayout } from './AdminLayout';
import { PRIORITY_COLORS, CATEGORY_ICONS } from '../../data/mockData';
import { MapPin, Flame, AlertTriangle, Loader2 } from 'lucide-react';
import { apiClient } from '../../../api/client';



const CITY_BOUNDS: Record<string, { minLat: number; maxLat: number; minLng: number; maxLng: number; cx: number; cy: number }> = {
  Bangalore: { minLat: 12.85, maxLat: 13.05, minLng: 77.55, maxLng: 77.75, cx: 300, cy: 250 },
  Chennai: { minLat: 12.95, maxLat: 13.15, minLng: 80.15, maxLng: 80.35, cx: 300, cy: 250 },
  Hyderabad: { minLat: 17.30, maxLat: 17.55, minLng: 78.30, maxLng: 78.55, cx: 300, cy: 250 },
  Mumbai: { minLat: 18.85, maxLat: 19.15, minLng: 72.75, maxLng: 72.95, cx: 300, cy: 250 },
  Delhi: { minLat: 28.45, maxLat: 28.80, minLng: 77.05, maxLng: 77.40, cx: 300, cy: 250 },
};

function MapCanvas({ city, complaints }: { city: string, complaints: any[] }) {
  const bounds = CITY_BOUNDS[city] || CITY_BOUNDS.Bangalore;
  const width = 600;
  const height = 500;

  // Map lat/lng to SVG coordinates
  function toSVG(lat: number, lng: number) {
    const x = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * width;
    const y = height - ((lat - bounds.minLat) / (bounds.maxLat - bounds.minLat)) * height;
    return { x, y };
  }

  // Generate mock road grid lines
  const roads = [];
  for (let i = 0; i < 5; i++) {
    const y = (height / 5) * i + height / 10;
    roads.push(<line key={`h${i}`} x1={0} y1={y} x2={width} y2={y} stroke="#e8edf5" strokeWidth={2} />);
  }
  for (let i = 0; i < 6; i++) {
    const x = (width / 6) * i + width / 12;
    roads.push(<line key={`v${i}`} x1={x} y1={0} x2={x} y2={height} stroke="#e8edf5" strokeWidth={2} />);
  }
  // Main arteries
  roads.push(<line key="m1" x1={0} y1={height * 0.45} x2={width} y2={height * 0.55} stroke="#d1d9e6" strokeWidth={4} />);
  roads.push(<line key="m2" x1={width * 0.4} y1={0} x2={width * 0.45} y2={height} stroke="#d1d9e6" strokeWidth={4} />);

  const relevantComplaints = complaints.filter(c => c.city === city);

  return (
    <div className="relative">
      <svg width="100%" viewBox={`0 0 ${width} ${height}`} className="rounded-lg bg-secondary/20">
        {/* Background */}
        <rect width={width} height={height} fill="#f8fafc" rx={8} />
        {/* Road grid */}
        {roads}
        {/* Complaint markers */}
        {relevantComplaints.map((c, i) => {
          const pos = toSVG(c.lat, c.lng);
          // Add some scatter to prevent perfect overlap
          const jitter = ((i % 7) - 3) * 12;
          const x = Math.max(20, Math.min(width - 20, pos.x + jitter));
          const y = Math.max(20, Math.min(height - 20, pos.y + jitter));
          const radius = c.priority === 'Critical' ? 18 : c.priority === 'High' ? 14 : c.priority === 'Medium' ? 11 : 8;
          const color = c.priority === 'Critical' ? '#ef4444' : c.priority === 'High' ? '#f97316' : c.priority === 'Medium' ? '#f59e0b' : '#22c55e';
          return (
            <g key={c.id}>
              {/* Pulse ring for critical */}
              {c.priority === 'Critical' && (
                <circle cx={x} cy={y} r={radius + 6} fill={color} opacity={0.2} />
              )}
              <circle cx={x} cy={y} r={radius} fill={color} opacity={0.85} />
              <text x={x} y={y + 4} textAnchor="middle" fontSize={10} fill="white" fontWeight="bold">
                {c.priority === 'Critical' ? '!' : c.priority[0]}
              </text>
            </g>
          );
        })}
        {/* Legend */}
        <g transform="translate(20, 20)">
          {[
            { color: '#ef4444', label: 'Critical', r: 9 },
            { color: '#f97316', label: 'High', r: 7 },
            { color: '#f59e0b', label: 'Medium', r: 5.5 },
            { color: '#22c55e', label: 'Low', r: 4 },
          ].map((item, i) => (
            <g key={item.label} transform={`translate(0, ${i * 22})`}>
              <circle cx={8} cy={8} r={item.r} fill={item.color} opacity={0.85} />
              <text x={20} y={12} fontSize={10} fill="#64748b">{item.label}</text>
            </g>
          ))}
        </g>
        {/* City label */}
        <text x={width / 2} y={height - 10} textAnchor="middle" fontSize={11} fill="#94a3b8">
          {city} — Simulated Map View
        </text>
      </svg>
    </div>
  );
}

export function AdminMap() {
  const [selectedCity, setSelectedCity] = useState('Bangalore');
  const [allComplaints, setAllComplaints] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    apiClient.get('/admin/complaints')
      .then(res => {
        const mapped = res.data.map((c: any) => ({
          id: c.id,
          title: c.title,
          category: c.issue_type,
          priority: c.priority,
          status: c.status || 'Submitted',
          location: c.address || '',
          city: c.city || '',
          area: c.area || c.address || 'Unknown',
          lat: c.latitude || 0,
          lng: c.longitude || 0
        }));
        setAllComplaints(mapped);
      })
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);

  const cityComplaints = allComplaints.filter(c => c.city === selectedCity);
  const criticalCount = cityComplaints.filter(c => c.priority === 'Critical').length;
  const unresolvedCount = cityComplaints.filter(c => c.status !== 'Resolved').length;

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center min-h-[50vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Hotspot Map</h1>
        <p className="text-muted-foreground text-sm mt-1">Visualize complaint density and identify infrastructure hotspots.</p>
      </div>

      {/* City selector */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {Object.keys(CITY_BOUNDS).map(city => (
          <button
            key={city}
            onClick={() => setSelectedCity(city)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedCity === city
                ? 'bg-primary text-primary-foreground'
                : 'bg-card border border-border text-foreground hover:bg-secondary'
            }`}
          >
            {city}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Map */}
        <div className="lg:col-span-3 bg-card border border-border rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold text-foreground flex items-center gap-2">
              <MapPin className="w-4 h-4 text-accent" /> {selectedCity} — Complaint Map
            </h2>
            <div className="flex items-center gap-3 text-sm">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span className="w-3 h-3 rounded-full bg-destructive inline-block" /> {criticalCount} Critical
              </span>
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <span className="w-3 h-3 rounded-full bg-amber-400 inline-block" /> {unresolvedCount} Unresolved
              </span>
            </div>
          </div>
          <MapCanvas city={selectedCity} complaints={allComplaints} />
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* City stats */}
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-500" /> {selectedCity} Stats
            </h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Total Complaints</span>
                <span className="font-medium text-foreground">{cityComplaints.length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Critical</span>
                <span className="font-medium text-destructive">{criticalCount}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Resolved</span>
                <span className="font-medium text-green-600">{cityComplaints.filter(c => c.status === 'Resolved').length}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">In Progress</span>
                <span className="font-medium text-amber-600">{cityComplaints.filter(c => c.status === 'In Progress').length}</span>
              </div>
            </div>
          </div>

          {/* Top hotspot areas */}
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="font-semibold text-foreground mb-3 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" /> Top Complaint Areas
            </h3>
            <div className="space-y-2">
              {cityComplaints.map((c) => (
                <div key={c.id} className="p-2.5 rounded-lg bg-secondary/30 hover:bg-secondary/60 transition-colors cursor-pointer">
                  <div className="flex items-start gap-2">
                    <span className="text-sm">{CATEGORY_ICONS[c.category as keyof typeof CATEGORY_ICONS] || '📝'}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-foreground truncate">{c.area}</p>
                      <p className="text-xs text-muted-foreground">{c.category}</p>
                    </div>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full flex-shrink-0 ${PRIORITY_COLORS[c.priority as keyof typeof PRIORITY_COLORS] || 'bg-gray-100 text-gray-800'}`}>
                      {c.priority}
                    </span>
                  </div>
                </div>
              )).slice(0, 5)}
            </div>
          </div>

          {/* Category breakdown for city */}
          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="font-semibold text-foreground mb-3">Category Breakdown</h3>
            {(['Pothole', 'Garbage', 'Broken Streetlight', 'Waterlogging', 'Fallen Tree', 'Damaged Road'] as const).map(cat => {
              const count = cityComplaints.filter(c => c.category === cat).length;
              if (count === 0) return null;
              return (
                <div key={cat} className="flex items-center gap-2 mb-2">
                  <span className="text-sm">{CATEGORY_ICONS[cat]}</span>
                  <div className="flex-1">
                    <div className="flex justify-between text-xs mb-0.5">
                      <span className="text-muted-foreground">{cat}</span>
                      <span className="font-medium text-foreground">{count}</span>
                    </div>
                    <div className="h-1.5 bg-border rounded-full overflow-hidden">
                      <div className="h-full bg-accent rounded-full" style={{ width: `${(count / cityComplaints.length) * 100}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
