
import React, { useState } from 'react';
import { User, Role } from '../types';
import { Search, Plus, Edit2, Trash2, Shield, MoreVertical } from 'lucide-react';

interface UserManagementProps {
  user: User;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
}

const UserManagement: React.FC<UserManagementProps> = ({ user, users, setUsers }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const deleteUser = (id: string) => {
    if (confirm('Hapus user ini?')) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setUsers(users.map(u => u.id === editingUser.id ? editingUser : u));
    setEditingUser(null);
  };

  const filteredUsers = users.filter(u => 
    u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Manajemen User</h2>
        <button className="bg-indigo-600 text-white p-2 rounded-xl">
          <Plus size={20} />
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        <input 
          placeholder="Cari user..."
          className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border outline-none text-sm"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="space-y-3">
        {filteredUsers.map(u => (
          <div key={u.id} className="bg-white p-4 rounded-2xl border shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center font-bold text-slate-600 text-lg">
                {u.fullName[0]}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h4 className="text-sm font-bold text-slate-800">{u.fullName}</h4>
                  {u.role === Role.ADMIN && <Shield size={12} className="text-amber-500" />}
                </div>
                <p className="text-[10px] text-slate-500 font-medium">@{u.username} • {u.role}</p>
                <p className="text-[10px] text-slate-400">{u.origin}</p>
              </div>
            </div>
            <div className="flex gap-1">
              <button onClick={() => setEditingUser(u)} className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                <Edit2 size={18} />
              </button>
              <button onClick={() => deleteUser(u.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editingUser && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6">
            <h3 className="text-lg font-bold mb-4">Edit User</h3>
            <form onSubmit={handleUpdate} className="space-y-4">
              <input 
                className="w-full p-3 rounded-xl bg-slate-50 border" 
                value={editingUser.fullName} 
                onChange={e => setEditingUser({...editingUser, fullName: e.target.value})} 
              />
              <select 
                className="w-full p-3 rounded-xl bg-slate-50 border"
                value={editingUser.role}
                onChange={e => setEditingUser({...editingUser, role: e.target.value as Role})}
              >
                <option value={Role.ANGGOTA}>ANGGOTA</option>
                <option value={Role.PEMBIMBING}>PEMBIMBING</option>
                <option value={Role.ADMIN}>ADMIN</option>
              </select>
              <div className="flex gap-2">
                <button type="button" onClick={() => setEditingUser(null)} className="flex-1 py-3 text-slate-500 font-bold border rounded-xl">Batal</button>
                <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl">Update</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
