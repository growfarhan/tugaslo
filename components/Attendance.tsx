
import React, { useState } from 'react';
import { User, Role, Attendance } from '../types';
// Fix: Added missing LogOut icon import
import { MapPin, CheckCircle2, Navigation, Clock, Search, LogOut } from 'lucide-react';

interface AttendanceProps {
  user: User;
  attendances: Attendance[];
  setAttendances: React.Dispatch<React.SetStateAction<Attendance[]>>;
  members: User[];
}

const AttendancePage: React.FC<AttendanceProps> = ({ user, attendances, setAttendances, members }) => {
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleAttendance = (type: 'MASUK' | 'PULANG') => {
    setLoading(true);
    if (!navigator.geolocation) {
      alert("Geolokasi tidak didukung oleh browser Anda");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const newAttendance: Attendance = {
          id: Math.random().toString(36).substr(2, 9),
          userId: user.id,
          userName: user.fullName,
          type,
          timestamp: Date.now(),
          location: {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          }
        };
        setAttendances([newAttendance, ...attendances]);
        setLoading(false);
        alert(`Absen ${type} berhasil!`);
      },
      (err) => {
        alert("Gagal mendapatkan lokasi. Harap izinkan akses GPS.");
        setLoading(false);
      }
    );
  };

  const userToday = attendances.filter(a => 
    a.userId === user.id && 
    new Date(a.timestamp).toDateString() === new Date().toDateString()
  );

  const hasMasuk = userToday.some(a => a.type === 'MASUK');
  const hasPulang = userToday.some(a => a.type === 'PULANG');

  const filteredAttendances = attendances.filter(a => 
    a.userName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 space-y-6">
      <h2 className="text-xl font-bold text-slate-800">Absensi Real-Time</h2>

      {user.role === Role.ANGGOTA && (
        <div className="bg-white rounded-3xl p-6 shadow-sm border space-y-6">
          <div className="text-center">
            <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-2">
              <Clock className="text-indigo-600" size={32} />
            </div>
            <h3 className="text-lg font-bold">{new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</h3>
            <p className="text-slate-400 text-xs">{new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => handleAttendance('MASUK')}
              disabled={loading || hasMasuk}
              className={`flex flex-col items-center justify-center p-6 rounded-2xl transition-all border-2 ${
                hasMasuk ? 'bg-green-50 border-green-200 text-green-600' : 'bg-white border-slate-100 text-slate-700 active:scale-95'
              }`}
            >
              <Navigation className={hasMasuk ? 'text-green-500' : 'text-slate-400'} size={24} />
              <span className="text-sm font-bold mt-2">Absen Masuk</span>
              {hasMasuk && <span className="text-[10px] font-medium opacity-70">Berhasil</span>}
            </button>
            <button
              onClick={() => handleAttendance('PULANG')}
              disabled={loading || !hasMasuk || hasPulang}
              className={`flex flex-col items-center justify-center p-6 rounded-2xl transition-all border-2 ${
                hasPulang ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 
                (!hasMasuk ? 'bg-slate-50 border-slate-100 text-slate-300' : 'bg-white border-slate-100 text-slate-700 active:scale-95')
              }`}
            >
              <LogOut className={hasPulang ? 'text-indigo-500' : 'text-slate-400'} size={24} />
              <span className="text-sm font-bold mt-2">Absen Pulang</span>
              {hasPulang && <span className="text-[10px] font-medium opacity-70">Berhasil</span>}
            </button>
          </div>

          <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex gap-3 items-start">
            <MapPin className="text-amber-600 shrink-0" size={18} />
            <p className="text-[11px] text-amber-800 leading-relaxed font-medium">
              Sistem mencatat lokasi GPS Anda secara real-time untuk memastikan keaslian kehadiran. Harap aktifkan GPS.
            </p>
          </div>
        </div>
      )}

      {(user.role === Role.ADMIN || user.role === Role.PEMBIMBING) && (
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input 
              placeholder="Cari nama anggota..."
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border outline-none text-sm"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="space-y-3">
            {filteredAttendances.length === 0 ? (
              <p className="text-center text-slate-400 py-10 text-sm">Tidak ada data absensi.</p>
            ) : (
              filteredAttendances.map(abs => (
                <div key={abs.id} className="bg-white p-4 rounded-2xl border shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${abs.type === 'MASUK' ? 'bg-green-500' : 'bg-indigo-500'}`}>
                      {abs.userName[0]}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">{abs.userName}</h4>
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-medium">
                        <span className={`px-1.5 py-0.5 rounded-full text-[8px] font-bold text-white ${abs.type === 'MASUK' ? 'bg-green-400' : 'bg-indigo-400'}`}>
                          {abs.type}
                        </span>
                        <span>{new Date(abs.timestamp).toLocaleTimeString('id-ID')}</span>
                      </div>
                    </div>
                  </div>
                  <a 
                    href={`https://www.google.com/maps?q=${abs.location.lat},${abs.location.lng}`}
                    target="_blank"
                    className="p-2 bg-slate-50 rounded-xl text-indigo-600 hover:bg-indigo-50"
                  >
                    <MapPin size={18} />
                  </a>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendancePage;
