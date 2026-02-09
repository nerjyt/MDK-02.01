export type UserRole = 'user' | 'support' | 'admin';

export interface User {
  id: number;
  email: string;
  password_hash: string;
  full_name: string;
  role: UserRole;
  created_at: Date;
}

export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';

export interface Ticket {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  created_by: number;
  assigned_to: number | null;
  created_at: Date;
  updated_at: Date;
}

export interface Comment {
  id: number;
  ticket_id: number;
  author_id: number;
  content: string;
  created_at: Date;
}

export interface Attachment {
  id: number;
  ticket_id: number;
  file_name: string;
  file_path: string;
  uploaded_at: Date;
}
