export type ComplaintStatus = 'Submitted' | 'Verified' | 'Assigned' | 'In Progress' | 'Resolved';
export type ComplaintCategory = 'Pothole' | 'Garbage' | 'Broken Streetlight' | 'Waterlogging' | 'Fallen Tree' | 'Damaged Road';
export type Priority = 'Low' | 'Medium' | 'High' | 'Critical';

export interface Complaint {
  id: string;
  title: string;
  category: ComplaintCategory;
  priority: Priority;
  status: ComplaintStatus;
  location: string;
  area: string;
  city: string;
  lat: number;
  lng: number;
  description: string;
  imageUrl: string;
  submittedBy: string;
  submittedAt: string;
  updatedAt: string;
  upvotes: number;
  assignedTo?: string;
}

export interface CitizenUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  points: number;
  badge: string;
  complaintsSubmitted: number;
  complaintsResolved: number;
  avatar: string;
}

export const CATEGORY_PRIORITY: Record<ComplaintCategory, Priority> = {
  'Pothole': 'High',
  'Garbage': 'Low',
  'Broken Streetlight': 'Medium',
  'Waterlogging': 'High',
  'Fallen Tree': 'Critical',
  'Damaged Road': 'High',
};

export const CATEGORY_ICONS: Record<ComplaintCategory, string> = {
  'Pothole': '🕳️',
  'Garbage': '🗑️',
  'Broken Streetlight': '💡',
  'Waterlogging': '🌊',
  'Fallen Tree': '🌳',
  'Damaged Road': '🚧',
};

export const PRIORITY_COLORS: Record<Priority, string> = {
  'Low': 'bg-green-100 text-green-800',
  'Medium': 'bg-yellow-100 text-yellow-800',
  'High': 'bg-orange-100 text-orange-800',
  'Critical': 'bg-red-100 text-red-800',
};

export const STATUS_COLORS: Record<ComplaintStatus, string> = {
  'Submitted': 'bg-blue-100 text-blue-800',
  'Verified': 'bg-purple-100 text-purple-800',
  'Assigned': 'bg-indigo-100 text-indigo-800',
  'In Progress': 'bg-amber-100 text-amber-800',
  'Resolved': 'bg-green-100 text-green-800',
};

export const STATUS_ORDER: ComplaintStatus[] = ['Submitted', 'Verified', 'Assigned', 'In Progress', 'Resolved'];

export const mockComplaints: Complaint[] = [
  {
    id: 'CMP-2024-001',
    title: 'Large pothole on MG Road causing accidents',
    category: 'Pothole',
    priority: 'Critical',
    status: 'In Progress',
    location: 'MG Road near Trinity Metro Station',
    area: 'MG Road',
    city: 'Bangalore',
    lat: 12.975,
    lng: 77.608,
    description: 'A very large pothole approximately 2 feet wide has formed near Trinity Metro Station. Multiple vehicles have been damaged. Immediate attention required.',
    imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop&auto=format',
    submittedBy: 'USR-002',
    submittedAt: '2024-06-10T09:23:00Z',
    updatedAt: '2024-06-12T14:00:00Z',
    upvotes: 47,
    assignedTo: 'BBMP Zone 3',
  },
  {
    id: 'CMP-2024-002',
    title: 'Overflowing garbage dump on Anna Nagar 2nd Avenue',
    category: 'Garbage',
    priority: 'Low',
    status: 'Verified',
    location: 'Anna Nagar 2nd Avenue, near park',
    area: 'Anna Nagar',
    city: 'Chennai',
    lat: 13.085,
    lng: 80.209,
    description: 'The garbage collection bin on 2nd Avenue has been overflowing for 3 days. It is creating a foul smell and health hazard for residents.',
    imageUrl: 'https://images.unsplash.com/photo-1604187351574-c75ca79f5807?w=400&h=300&fit=crop&auto=format',
    submittedBy: 'USR-002',
    submittedAt: '2024-06-11T07:45:00Z',
    updatedAt: '2024-06-11T12:30:00Z',
    upvotes: 12,
    assignedTo: undefined,
  },
  {
    id: 'CMP-2024-003',
    title: 'Three streetlights non-functional on Banjara Hills Road No.12',
    category: 'Broken Streetlight',
    priority: 'Medium',
    status: 'Assigned',
    location: 'Road No.12, Banjara Hills',
    area: 'Banjara Hills',
    city: 'Hyderabad',
    lat: 17.413,
    lng: 78.445,
    description: 'Three consecutive streetlights have not been working for a week. The stretch becomes very dark after sunset posing safety risks.',
    imageUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=400&h=300&fit=crop&auto=format',
    submittedBy: 'USR-003',
    submittedAt: '2024-06-09T20:15:00Z',
    updatedAt: '2024-06-13T10:00:00Z',
    upvotes: 23,
    assignedTo: 'GHMC Electrical Division',
  },
  {
    id: 'CMP-2024-004',
    title: 'Severe waterlogging at Connaught Place underpass',
    category: 'Waterlogging',
    priority: 'High',
    status: 'Submitted',
    location: 'Connaught Place Underpass, Block A',
    area: 'Connaught Place',
    city: 'Delhi',
    lat: 28.630,
    lng: 77.219,
    description: 'After yesterday\'s rain, the underpass at Connaught Place has been waterlogged for over 12 hours. Traffic is heavily disrupted.',
    imageUrl: 'https://images.unsplash.com/photo-1548613053-22087dd8edb8?w=400&h=300&fit=crop&auto=format',
    submittedBy: 'USR-003',
    submittedAt: '2024-06-14T08:30:00Z',
    updatedAt: '2024-06-14T08:30:00Z',
    upvotes: 89,
    assignedTo: undefined,
  },
  {
    id: 'CMP-2024-005',
    title: 'Fallen tree blocking Marine Drive completely',
    category: 'Fallen Tree',
    priority: 'Critical',
    status: 'Resolved',
    location: 'Marine Drive, near Chowpatty',
    area: 'Marine Drive',
    city: 'Mumbai',
    lat: 18.943,
    lng: 72.822,
    description: 'A large banyan tree has fallen across Marine Drive after the storm. Road is completely blocked. Emergency services needed.',
    imageUrl: 'https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?w=400&h=300&fit=crop&auto=format',
    submittedBy: 'USR-002',
    submittedAt: '2024-06-08T14:00:00Z',
    updatedAt: '2024-06-08T17:30:00Z',
    upvotes: 156,
    assignedTo: 'BMC Emergency',
  },
  {
    id: 'CMP-2024-006',
    title: 'Road severely damaged on Whitefield Main Road',
    category: 'Damaged Road',
    priority: 'High',
    status: 'In Progress',
    location: 'Whitefield Main Road near ITPL',
    area: 'Whitefield',
    city: 'Bangalore',
    lat: 12.981,
    lng: 77.730,
    description: 'The entire road surface has broken down with multiple deep cracks and potholes. Heavy vehicle movement has made it worse.',
    imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop&auto=format',
    submittedBy: 'USR-004',
    submittedAt: '2024-06-07T11:00:00Z',
    updatedAt: '2024-06-13T09:00:00Z',
    upvotes: 67,
    assignedTo: 'BBMP Road Repair Team',
  },
  {
    id: 'CMP-2024-007',
    title: 'Pothole on T Nagar bus route causing accidents',
    category: 'Pothole',
    priority: 'High',
    status: 'Verified',
    location: 'Pondy Bazaar, T Nagar',
    area: 'T Nagar',
    city: 'Chennai',
    lat: 13.040,
    lng: 80.234,
    description: 'A deep pothole on the main bus route in T Nagar has caused several two-wheeler accidents. Needs urgent repair.',
    imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop&auto=format',
    submittedBy: 'USR-003',
    submittedAt: '2024-06-12T16:00:00Z',
    updatedAt: '2024-06-13T09:00:00Z',
    upvotes: 34,
    assignedTo: undefined,
  },
  {
    id: 'CMP-2024-008',
    title: 'Garbage dumped at Jubilee Hills roundabout',
    category: 'Garbage',
    priority: 'Low',
    status: 'Resolved',
    location: 'Jubilee Hills Check Post, Road No.36',
    area: 'Jubilee Hills',
    city: 'Hyderabad',
    lat: 17.432,
    lng: 78.407,
    description: 'A large mound of construction waste and household garbage has been illegally dumped near the roundabout.',
    imageUrl: 'https://images.unsplash.com/photo-1604187351574-c75ca79f5807?w=400&h=300&fit=crop&auto=format',
    submittedBy: 'USR-004',
    submittedAt: '2024-06-05T10:00:00Z',
    updatedAt: '2024-06-07T15:00:00Z',
    upvotes: 18,
    assignedTo: 'GHMC Sanitation',
  },
  {
    id: 'CMP-2024-009',
    title: 'Multiple streetlights out on Linking Road',
    category: 'Broken Streetlight',
    priority: 'Medium',
    status: 'In Progress',
    location: 'Linking Road, Bandra West',
    area: 'Bandra',
    city: 'Mumbai',
    lat: 19.054,
    lng: 72.831,
    description: 'About 8 streetlights along Linking Road are not working. The shopping area becomes dangerous after dark.',
    imageUrl: 'https://images.unsplash.com/photo-1557804506-669a67965ba0?w=400&h=300&fit=crop&auto=format',
    submittedBy: 'USR-004',
    submittedAt: '2024-06-11T21:00:00Z',
    updatedAt: '2024-06-13T11:00:00Z',
    upvotes: 29,
    assignedTo: 'Brihanmumbai Electric Supply',
  },
  {
    id: 'CMP-2024-010',
    title: 'Waterlogging near Silk Board junction',
    category: 'Waterlogging',
    priority: 'High',
    status: 'Assigned',
    location: 'Silk Board Junction, Hosur Road',
    area: 'Silk Board',
    city: 'Bangalore',
    lat: 12.916,
    lng: 77.622,
    description: 'The junction gets waterlogged every time it rains causing massive traffic jams. Drain cleaning needed.',
    imageUrl: 'https://images.unsplash.com/photo-1548613053-22087dd8edb8?w=400&h=300&fit=crop&auto=format',
    submittedBy: 'USR-002',
    submittedAt: '2024-06-13T09:30:00Z',
    updatedAt: '2024-06-14T10:00:00Z',
    upvotes: 45,
    assignedTo: 'BBMP Drain Division',
  },
  {
    id: 'CMP-2024-011',
    title: 'Tree branches blocking footpath on Indiranagar 100ft Road',
    category: 'Fallen Tree',
    priority: 'Critical',
    status: 'Submitted',
    location: '100ft Road, Indiranagar',
    area: 'Indiranagar',
    city: 'Bangalore',
    lat: 12.978,
    lng: 77.641,
    description: 'Large branches from a storm have fallen and completely blocked the footpath and are encroaching onto the road.',
    imageUrl: 'https://images.unsplash.com/photo-1504701954957-2010ec3bcec1?w=400&h=300&fit=crop&auto=format',
    submittedBy: 'USR-003',
    submittedAt: '2024-06-14T06:15:00Z',
    updatedAt: '2024-06-14T06:15:00Z',
    upvotes: 31,
    assignedTo: undefined,
  },
  {
    id: 'CMP-2024-012',
    title: 'Road damage near Gachibowli flyover approach',
    category: 'Damaged Road',
    priority: 'High',
    status: 'Verified',
    location: 'Gachibowli Flyover, Financial District',
    area: 'Gachibowli',
    city: 'Hyderabad',
    lat: 17.441,
    lng: 78.345,
    description: 'The road leading to the flyover approach has developed severe cracks and potholes. Heavy vehicles are struggling.',
    imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop&auto=format',
    submittedBy: 'USR-004',
    submittedAt: '2024-06-10T14:00:00Z',
    updatedAt: '2024-06-12T16:00:00Z',
    upvotes: 52,
    assignedTo: undefined,
  },
];

export const mockCitizen: CitizenUser = {
  id: 'USR-001',
  name: 'Arjun Sharma',
  email: 'arjun.sharma@email.com',
  phone: '+91 98765 43210',
  points: 840,
  badge: 'Gold Reporter',
  complaintsSubmitted: 12,
  complaintsResolved: 8,
  avatar: 'AS',
};

export const BADGES = [
  { name: 'First Reporter', minPoints: 0, icon: '🌱' },
  { name: 'Active Citizen', minPoints: 200, icon: '⭐' },
  { name: 'Silver Reporter', minPoints: 500, icon: '🥈' },
  { name: 'Gold Reporter', minPoints: 800, icon: '🥇' },
  { name: 'Civic Champion', minPoints: 1500, icon: '🏆' },
];

export function getBadge(points: number) {
  const eligible = BADGES.filter(b => points >= b.minPoints);
  return eligible[eligible.length - 1];
}

export const adminStats = {
  totalComplaints: 247,
  resolvedThisMonth: 89,
  pendingCritical: 14,
  avgResolutionDays: 3.2,
  complaintsByCategory: [
    { name: 'Pothole', count: 78 },
    { name: 'Garbage', count: 52 },
    { name: 'Broken Streetlight', count: 41 },
    { name: 'Waterlogging', count: 38 },
    { name: 'Fallen Tree', count: 19 },
    { name: 'Damaged Road', count: 19 },
  ],
  complaintsByStatus: [
    { name: 'Submitted', count: 43, color: '#3b82f6' },
    { name: 'Verified', count: 38, color: '#8b5cf6' },
    { name: 'Assigned', count: 29, color: '#6366f1' },
    { name: 'In Progress', count: 48, color: '#f59e0b' },
    { name: 'Resolved', count: 89, color: '#22c55e' },
  ],
  weeklyTrend: [
    { day: 'Mon', submitted: 12, resolved: 8 },
    { day: 'Tue', submitted: 18, resolved: 11 },
    { day: 'Wed', submitted: 15, resolved: 14 },
    { day: 'Thu', submitted: 22, resolved: 9 },
    { day: 'Fri', submitted: 19, resolved: 16 },
    { day: 'Sat', submitted: 8, resolved: 12 },
    { day: 'Sun', submitted: 6, resolved: 7 },
  ],
  cityBreakdown: [
    { city: 'Bangalore', count: 87 },
    { city: 'Chennai', count: 63 },
    { city: 'Hyderabad', count: 52 },
    { city: 'Mumbai', count: 45 },
  ],
};

export const hotspots = [
  { id: 1, lat: 12.975, lng: 77.608, count: 23, area: 'MG Road, Bangalore' },
  { id: 2, lat: 12.916, lng: 77.622, count: 31, area: 'Silk Board, Bangalore' },
  { id: 3, lat: 12.981, lng: 77.730, count: 18, area: 'Whitefield, Bangalore' },
  { id: 4, lat: 13.085, lng: 80.209, count: 15, area: 'Anna Nagar, Chennai' },
  { id: 5, lat: 13.040, lng: 80.234, count: 21, area: 'T Nagar, Chennai' },
  { id: 6, lat: 17.413, lng: 78.445, count: 19, area: 'Banjara Hills, Hyderabad' },
  { id: 7, lat: 17.441, lng: 78.345, count: 14, area: 'Gachibowli, Hyderabad' },
  { id: 8, lat: 18.943, lng: 72.822, count: 27, area: 'Marine Drive, Mumbai' },
  { id: 9, lat: 19.054, lng: 72.831, count: 16, area: 'Bandra, Mumbai' },
  { id: 10, lat: 28.630, lng: 77.219, count: 22, area: 'Connaught Place, Delhi' },
];
