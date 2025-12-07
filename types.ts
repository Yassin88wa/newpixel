
export interface UserPermissions {
  menus: {
    dashboard: boolean;
    users: boolean;
    orders: boolean;
    products: boolean;
    tickets: boolean;
    settings: boolean;
    quizzes: boolean;
    applications: boolean;
    content: boolean;
    creators: boolean;
    rules: boolean;
    tutorials: boolean;
  };
  actions: {
    canBanUsers: boolean;
    canDeleteProducts: boolean;
    canViewRevenue: boolean;
    canReplyTickets: boolean;
    canEditSettings: boolean;
  };
  manageableDepts?: string[]; // Array of Department names this user can manage applications for (e.g. ['LSPD', 'SAHP'])
}

export interface WebUser {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'editor' | 'customer' | string; // Allow custom role strings
  roleLabel?: string; // Display name for the role (e.g. "Police Chief")
  job?: 'police' | 'ems' | 'doj' | 'mechanic' | 'citizen'; 
  status: 'active' | 'banned' | 'pending';
  isWhitelisted?: boolean; // New Field: If they passed the quiz
  joinDate: string;
  avatar: string;
  totalSpent: number;
  walletBalance: number;
  password?: string;
  discordId?: string;
  permissions?: UserPermissions;
}

export interface Order {
  id: string;
  customerName: string;
  productCount: number;
  total: number;
  status: 'completed' | 'pending' | 'cancelled' | 'processing';
  date: string;
  item?: string;
  price?: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  sales: number;
  image: string;
  status: 'active' | 'draft';
  features?: string[];
  color?: string;
  featured?: boolean;
}

export interface Ticket {
  id: string;
  subject: string;
  user: string;
  category?: string; // Added category field
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'closed' | 'replied';
  lastUpdate: string;
  date?: string;
  messages?: any[];
}

export interface Player {
  id: string;
  name: string;
  job: string;
  rank: string;
  ping: number;
  wallet: number;
  bank: number;
  phone: string;
  playTime: string;
  status: 'online' | 'offline';
  avatar: string;
}

export interface VIPPackage {
  id: string;
  name: string;
  price: number;
  coins: number;
  color: string;
  features: string[];
}

export interface ScriptResource {
  name: string;
  version: string;
  author: string;
  status: 'running' | 'stopped' | 'error';
  cpu: number;
  ram: number;
}

export interface Question {
  id: string;
  text: string;
  type: 'multiple_choice' | 'text';
  options?: string[];
  correctOption?: number;
}

export interface Quiz {
  id: string;
  title: string;
  role: string;
  questions: Question[];
  passingScore: number;
  timeLimit: number;
  isActive: boolean;
  applicantsCount: number;
  desc?: string;
  icon?: any;
  color?: string;
  difficulty?: string;
}

export interface BlogPost {
  id: string;
  title: string;
  category: string;
  status: 'published' | 'draft';
  date: string;
  author: string;
  views: number;
  content?: string;
  excerpt?: string;
  image?: string;
  readTime?: string;
  role?: string;
  featured?: boolean;
  tags?: string[];
}

export interface JobApplication {
  id: string;
  applicantName: string;
  discordId: string;
  jobRole: string; // This matches the JobListing title
  jobDept?: string; // Helper to store 'LSPD', 'EMS' etc.
  age: string | number;
  submissionDate: string;
  quizScore: number;
  status: 'pending' | 'accepted' | 'rejected' | 'interview' | 'tentative';
  avatar?: string;
  answers?: {
    question: string;
    answer: string;
  }[];
}

export interface JobListing {
  id: string;
  title: string;
  dept: string; // The Department Code (e.g., LSPD)
  type: 'gov' | 'civ';
  icon: string; 
  color: string;
  salary: string;
  slots: string;
  difficulty: string;
  description: string;
  requirements: string[];
  image: string;
}

export interface Rule {
  id: string | number;
  category: string;
  title: string;
  desc: string;
  severity: 'Low' | 'Medium' | 'High';
  punishment: string;
  badge?: string;
}

export interface Tutorial {
  id: string;
  title: string;
  description: string;
  videoUrl: string; // YouTube URL
  thumbnail?: string;
  category: 'General' | 'Jobs' | 'Crim' | 'Systems';
  date: string;
  duration?: string;
}

export interface ContentCreator {
  id: string;
  name: string;
  platform: 'YouTube' | 'Twitch' | 'TikTok' | 'Kick';
  channelUrl: string;
  followersCount: string;
  status: 'Active' | 'Inactive' | 'Pending';
  isLive?: boolean; // New Field
  referralCode?: string;
  joinedDate: string;
  avatar: string;
  description?: string;
}

export interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
}
