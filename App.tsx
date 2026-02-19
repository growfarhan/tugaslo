
import React, { useState, useEffect, useCallback } from 'react';
import { Role, User, Post, Task, Attendance, Message } from './types';
import { INITIAL_USERS, NAV_ITEMS, ADMIN_ONLY_NAV } from './constants';
import Login from './components/Auth';
import Feed from './components/Feed';
import Tasks from './components/Tasks';
import AttendancePage from './components/Attendance';
import Messages from './components/Messages';
import UserManagement from './components/UserManagement';
import Profile from './components/Profile';
// Fix: Added missing Users icon import
import { Menu, X, LogOut, LayoutGrid, Users } from 'lucide-react';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('tugaslo_user');
    return saved ? JSON.parse(saved) : null;
  });
  
  const [activeTab, setActiveTab] = useState('feed');
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('tugaslo_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [posts, setPosts] = useState<Post[]>(() => {
    const saved = localStorage.getItem('tugaslo_posts');
    return saved ? JSON.parse(saved) : [];
  });

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('tugaslo_tasks');
    return saved ? JSON.parse(saved) : [];
  });

  const [attendances, setAttendances] = useState<Attendance[]>(() => {
    const saved = localStorage.getItem('tugaslo_attendance');
    return saved ? JSON.parse(saved) : [];
  });

  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('tugaslo_messages');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('tugaslo_users', JSON.stringify(users));
    localStorage.setItem('tugaslo_posts', JSON.stringify(posts));
    localStorage.setItem('tugaslo_tasks', JSON.stringify(tasks));
    localStorage.setItem('tugaslo_attendance', JSON.stringify(attendances));
    localStorage.setItem('tugaslo_messages', JSON.stringify(messages));
    if (currentUser) localStorage.setItem('tugaslo_user', JSON.stringify(currentUser));
    else localStorage.removeItem('tugaslo_user');
  }, [users, posts, tasks, attendances, messages, currentUser]);

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('tugaslo_user');
  };

  if (!currentUser) {
    return (
      <Login 
        onLogin={(u) => setCurrentUser(u)} 
        users={users} 
        setUsers={setUsers} 
      />
    );
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'feed':
        return <Feed user={currentUser} posts={posts} setPosts={setPosts} />;
      case 'tasks':
        return <Tasks user={currentUser} tasks={tasks} setTasks={setTasks} members={users.filter(u => u.role === Role.ANGGOTA)} />;
      case 'attendance':
        return <AttendancePage user={currentUser} attendances={attendances} setAttendances={setAttendances} members={users.filter(u => u.role === Role.ANGGOTA)} />;
      case 'messages':
        return <Messages user={currentUser} messages={messages} setMessages={setMessages} />;
      case 'users':
        return <UserManagement user={currentUser} users={users} setUsers={setUsers} />;
      case 'profile':
        return <Profile user={currentUser} onLogout={handleLogout} />;
      default:
        return <Feed user={currentUser} posts={posts} setPosts={setPosts} />;
    }
  };

  return (
    <div className="min-h-screen pb-24 bg-slate-50 relative overflow-x-hidden">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40 px-4 py-3 flex justify-between items-center shadow-sm">
        <h1 className="text-xl font-bold text-indigo-600 flex items-center gap-2">
          <LayoutGrid className="text-indigo-600" size={24} />
          TUGASLO!
        </h1>
        <div className="flex items-center gap-2">
          <span className="text-xs bg-indigo-100 text-indigo-700 font-bold px-2 py-1 rounded-full uppercase tracking-wider">
            {currentUser.role}
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto w-full">
        {renderContent()}
      </main>

      {/* Floating Bottom Navigation */}
      <nav className="fixed bottom-4 left-4 right-4 bg-white/90 backdrop-blur-md border shadow-xl rounded-2xl p-2 flex justify-around items-center z-50 max-w-md mx-auto">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
              activeTab === item.id ? 'text-indigo-600 bg-indigo-50 font-bold' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            {item.icon}
            <span className="text-[10px] mt-1">{item.label}</span>
          </button>
        ))}
        {currentUser.role === Role.ADMIN && (
          <button
            onClick={() => setActiveTab('users')}
            className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all ${
              activeTab === 'users' ? 'text-indigo-600 bg-indigo-50 font-bold' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Users size={24} />
            <span className="text-[10px] mt-1">Users</span>
          </button>
        )}
      </nav>
    </div>
  );
};

export default App;
