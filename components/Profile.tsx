
import React from 'react';
import { User } from '../types';
import { Instagram, Phone, School, LogOut, Settings, Award } from 'lucide-react';

interface ProfileProps {
  user: User;
  onLogout: () => void;
}

const Profile: React.FC<ProfileProps> = ({ user, onLogout }) => {
  return (
    <div className="p-4 space-y-6">
      {/* Profile Header */}
      <div className="bg-white rounded-3xl p-8 shadow-sm border text-center space-y-4">
        <div className="relative inline-block">
          <div className="w-24 h-24 rounded-full bg-indigo-100 flex items-center justify-center text-4xl font-bold text-indigo-600 mx-auto border-4 border-white shadow-lg">
            {user.fullName[0]}
          </div>
          <div className="absolute bottom-0 right-0 bg-indigo-600 text-white p-1.5 rounded-full border-2 border-white">
            <Award size={16} />
          </div>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-slate-800">{user.fullName}</h2>
          <p className="text-indigo-600 font-bold text-sm">@{user.username}</p>
        </div>
        <div className="inline-block px-4 py-1.5 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold uppercase tracking-widest">
          {user.role}
        </div>
      </div>

      {/* Profile Details */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border space-y-4">
        <h3 className="font-bold text-slate-800 text-sm mb-2">Detail Informasi</h3>
        
        <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-2xl">
          <Instagram className="text-pink-500" size={20} />
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Instagram</p>
            <p className="text-sm text-slate-700 font-medium">{user.instagram}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-2xl">
          <Phone className="text-green-500" size={20} />
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">WhatsApp</p>
            <p className="text-sm text-slate-700 font-medium">{user.whatsapp}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-2xl">
          <School className="text-blue-500" size={20} />
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Asal Institusi</p>
            <p className="text-sm text-slate-700 font-medium">{user.origin}</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="space-y-3">
        <button className="w-full flex items-center justify-between p-4 bg-white border rounded-2xl font-bold text-sm text-slate-700 hover:bg-slate-50 transition-colors">
          <div className="flex items-center gap-3">
            <Settings size={20} className="text-slate-400" /> Pengaturan Akun
          </div>
        </button>
        <button 
          onClick={onLogout}
          className="w-full flex items-center justify-between p-4 bg-red-50 border border-red-100 rounded-2xl font-bold text-sm text-red-600 hover:bg-red-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <LogOut size={20} /> Keluar Aplikasi
          </div>
        </button>
      </div>
    </div>
  );
};

export default Profile;
