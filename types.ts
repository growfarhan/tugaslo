
export enum Role {
  ADMIN = 'ADMIN',
  ANGGOTA = 'ANGGOTA',
  PEMBIMBING = 'PEMBIMBING'
}

export interface User {
  id: string;
  fullName: string;
  instagram: string;
  whatsapp: string;
  origin: string;
  username: string;
  password?: string;
  role: Role;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  text: string;
  image?: string;
  likes: string[]; // User IDs
  comments: Comment[];
  createdAt: number;
}

export interface Comment {
  id: string;
  authorName: string;
  text: string;
  createdAt: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  deadlineDate: string;
  deadlineTime: string;
  collectionLink?: string;
  pdfOrImage?: string;
  assignedTo: string; // 'ALL' or specific UserID
  creatorId: string;
  submissions: TaskSubmission[];
}

export interface TaskSubmission {
  userId: string;
  userName: string;
  fileUrl: string;
  submittedAt: number;
  grade?: number;
  feedback?: string;
}

export interface Attendance {
  id: string;
  userId: string;
  userName: string;
  type: 'MASUK' | 'PULANG';
  timestamp: number;
  location: {
    lat: number;
    lng: number;
  };
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: Role;
  text?: string;
  image?: string;
  timestamp: number;
}
