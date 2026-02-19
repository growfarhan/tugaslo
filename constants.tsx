
import React from 'react';
import { LayoutDashboard, Users, FileText, MapPin, MessageSquare, Home, PlusSquare, User, LogOut } from 'lucide-react';

export const INITIAL_USERS = [
  { 
    id: '1', 
    fullName: 'Super Admin', 
    instagram: '@admin_tugaslo', 
    whatsapp: '08123456789', 
    origin: 'Kantor Pusat', 
    username: 'admin', 
    password: '123', 
    role: 'ADMIN' 
  },
  { 
    id: '2', 
    fullName: 'Pak Budi Pembimbing', 
    instagram: '@budi_pmb', 
    whatsapp: '08123456781', 
    origin: 'Universitas Indonesia', 
    username: 'pmb', 
    password: '123', 
    role: 'PEMBIMBING' 
  },
  { 
    id: '3', 
    fullName: 'Siswa Contoh', 
    instagram: '@siswa_lo', 
    whatsapp: '08123456782', 
    origin: 'SMA Negeri 1', 
    username: 'member', 
    password: '123', 
    role: 'ANGGOTA' 
  }
];

export const NAV_ITEMS = [
  { id: 'feed', label: 'Feed', icon: <Home size={24} /> },
  { id: 'tasks', label: 'Tugas', icon: <FileText size={24} /> },
  { id: 'attendance', label: 'Absensi', icon: <MapPin size={24} /> },
  { id: 'messages', label: 'Chat', icon: <MessageSquare size={24} /> },
  { id: 'profile', label: 'Profil', icon: <User size={24} /> },
];

export const ADMIN_ONLY_NAV = [
  { id: 'users', label: 'Users', icon: <Users size={24} /> }
];
