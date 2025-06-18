export interface User {
  id: string;
  name: string;
  email: string;
  type: 'adminsupervisor' | 'supervisor';
  status: 'active' | 'inactive';
  createdAt: Date;
  createdBy?: string;
}

export interface Farmer {
  id: string;
  name: string;
  email: string;
  location: string;
  status: 'active' | 'inactive';
  joinedAt: Date;
}

export interface Advertisement {
  id: string;
  title: string;
  content: string;
  type: 'product' | 'service' | 'announcement';
  status: 'active' | 'inactive';
  createdBy: string;
  createdAt: Date;
  expiresAt?: Date;
}

export interface ConversationEntry {
  id: string;
  content: string;
  sender: 'farmer' | 'supervisor';
  senderName: string;
  timestamp: Date;
}

export interface Message {
  id: string;
  farmerId: string;
  farmerName: string;
  subject: string;
  content: string;
  priority: 'low' | 'medium' | 'high';
  status: 'unread' | 'read' | 'replied';
  createdAt: Date;
  conversation: ConversationEntry[];
}

export interface HarvestRequest {
  id: string;
  farmerId: string;
  farmerName: string;
  cropType: string;
  quantity: number;
  requestedDate: Date;
  status: 'pending' | 'approved' | 'rejected';
}
