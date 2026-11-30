export type Language = 'id' | 'en';
export type ThemeMode = 'light' | 'dark';

export type AppPage =
  | 'home'
  | 'monitoring'
  | 'analysis'
  | 'complaints'
  | 'overview'
  | 'profile';

export type Sentiment = 'Positive' | 'Negative' | 'Neutral';

export type PlatformSource =
  | 'Instagram'
  | 'TikTok'
  | 'X (Twitter)'
  | 'Facebook'
  | 'Website'
  | 'Customer Service'
  | 'Other Manual Sources';

export type IndustryType =
  | 'Food and Beverage'
  | 'Beauty and Skincare'
  | 'Fashion'
  | 'Technology'
  | 'Hospitality'
  | 'Retail'
  | 'Education'
  | 'Small and Medium Enterprises'
  | 'Service Companies'
  | 'Other Industries';

export type PriorityLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export type ComplaintStatus =
  | 'Complaint Detected'
  | 'Under Investigation'
  | 'In Progress'
  | 'Resolved'
  | 'Closed';

export type ComplaintCategory =
  | 'Product Quality'
  | 'Customer Service'
  | 'Delivery'
  | 'Payment'
  | 'Operational Issues'
  | 'Website or Application'
  | 'Other Complaints';

export interface UserAccount {
  id: string;
  username: string;
  fullName: string;
  email: string;
  passwordHash: string;
  avatarId: string;
  role: string;
  isDemo?: boolean;
  createdAt: string;
}

export interface Brand {
  id: string;
  ownerId: string;
  name: string;
  industry: IndustryType;
  description: string;
  accentColor: string;
  isDemo?: boolean;
  createdAt: string;
}

export interface MonitoringRecord {
  id: string;
  brandId: string;
  source: PlatformSource;
  date: string; // YYYY-MM-DD
  reporter: string;
  content: string;
  keyword: string;
  category: ComplaintCategory | 'General Praise' | 'Brand Discussion';
  sentiment: Sentiment;
  isDemo?: boolean;
  createdAt: string;
}

export interface ComplaintTimelineEntry {
  id: string;
  status: ComplaintStatus;
  timestamp: string; // ISO string
  note: string;
  updatedBy: string;
}

export interface Complaint {
  id: string;
  brandId: string;
  customerName: string;
  source: PlatformSource;
  reportedAt: string; // ISO string
  priority: PriorityLevel;
  keyword: string;
  category: ComplaintCategory;
  details: string;
  status: ComplaintStatus;
  assignedTo: string;
  followUpNotes: string;
  timeline: ComplaintTimelineEntry[];
  isDemo?: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  targetPage: AppPage;
  brandId?: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}
