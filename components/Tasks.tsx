
import React, { useState } from 'react';
import { User, Task, Role, TaskSubmission } from '../types';
import { Plus, Clock, FileText, ChevronRight, CheckCircle2, Link as LinkIcon, Trash2, Edit2, Upload, Star } from 'lucide-react';
import { getGradingAdvice } from '../services/geminiService';

interface TasksProps {
  user: User;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  members: User[];
}

const Tasks: React.FC<TasksProps> = ({ user, tasks, setTasks, members }) => {
  const [showForm, setShowForm] = useState(false);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [submittingTask, setSubmittingTask] = useState<string | null>(null);
  const [gradingTask, setGradingTask] = useState<{taskId: string, submissionIdx: number} | null>(null);
  const [loadingAdvice, setLoadingAdvice] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    deadlineDate: '',
    deadlineTime: '',
    collectionLink: '',
    assignedTo: 'ALL',
    file: null as string | null
  });

  const [submissionData, setSubmissionData] = useState({
    fileUrl: '',
    note: ''
  });

  const [gradingData, setGradingData] = useState({
    grade: 0,
    feedback: ''
  });

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      ...formData,
      creatorId: user.id,
      submissions: []
    };
    setTasks([newTask, ...tasks]);
    setShowForm(false);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ title: '', description: '', deadlineDate: '', deadlineTime: '', collectionLink: '', assignedTo: 'ALL', file: null });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, isSubmission = false) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (isSubmission) setSubmissionData({ ...submissionData, fileUrl: reader.result as string });
        else setFormData({ ...formData, file: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const submitTask = (taskId: string) => {
    setTasks(tasks.map(t => {
      if (t.id === taskId) {
        const submission: TaskSubmission = {
          userId: user.id,
          userName: user.fullName,
          fileUrl: submissionData.fileUrl || 'Mock Submission URL',
          submittedAt: Date.now()
        };
        return { ...t, submissions: [...t.submissions, submission] };
      }
      return t;
    }));
    setSubmittingTask(null);
    setSubmissionData({ fileUrl: '', note: '' });
  };

  const requestAiAdvice = async (task: Task, submission: TaskSubmission) => {
    setLoadingAdvice(true);
    const advice = await getGradingAdvice(task.title, task.description, gradingData.feedback);
    setGradingData(prev => ({ ...prev, feedback: advice || prev.feedback }));
    setLoadingAdvice(false);
  };

  const saveGrade = () => {
    if (!gradingTask) return;
    setTasks(tasks.map(t => {
      if (t.id === gradingTask.taskId) {
        const subs = [...t.submissions];
        subs[gradingTask.submissionIdx] = { 
          ...subs[gradingTask.submissionIdx], 
          grade: gradingData.grade, 
          feedback: gradingData.feedback 
        };
        return { ...t, submissions: subs };
      }
      return t;
    }));
    setGradingTask(null);
    setGradingData({ grade: 0, feedback: '' });
  };

  const deleteTask = (id: string) => {
    if (confirm('Hapus tugas ini?')) {
      setTasks(tasks.filter(t => t.id !== id));
    }
  };

  // Filter tasks based on role
  const visibleTasks = user.role === Role.ANGGOTA 
    ? tasks.filter(t => t.assignedTo === 'ALL' || t.assignedTo === user.id)
    : tasks;

  return (
    <div className="p-4 space-y-4">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-xl font-bold text-slate-800">Daftar Tugas</h2>
        {(user.role === Role.ADMIN || user.role === Role.PEMBIMBING) && (
          <button 
            onClick={() => setShowForm(true)}
            className="flex items-center gap-1 bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-bold shadow-md shadow-indigo-100"
          >
            <Plus size={18} />
            Buat Tugas
          </button>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-bold mb-4">Buat Tugas Baru</h3>
            <form onSubmit={handleCreateTask} className="space-y-3">
              <input required placeholder="Judul Tugas" className="w-full p-3 rounded-xl bg-slate-50 border" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
              <textarea required placeholder="Deskripsi Tugas" className="w-full p-3 rounded-xl bg-slate-50 border h-24" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
              <div className="grid grid-cols-2 gap-3">
                <input required type="date" className="p-3 rounded-xl bg-slate-50 border" value={formData.deadlineDate} onChange={e => setFormData({...formData, deadlineDate: e.target.value})} />
                <input required type="time" className="p-3 rounded-xl bg-slate-50 border" value={formData.deadlineTime} onChange={e => setFormData({...formData, deadlineTime: e.target.value})} />
              </div>
              <input placeholder="Link Pengumpulan (Opsional)" className="w-full p-3 rounded-xl bg-slate-50 border" value={formData.collectionLink} onChange={e => setFormData({...formData, collectionLink: e.target.value})} />
              
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500">Ditujukan kepada:</label>
                <select className="w-full p-3 rounded-xl bg-slate-50 border" value={formData.assignedTo} onChange={e => setFormData({...formData, assignedTo: e.target.value})}>
                  <option value="ALL">Semua Anggota</option>
                  {members.map(m => <option key={m.id} value={m.id}>{m.fullName}</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-500">File PDF/Gambar (Opsional):</label>
                <input type="file" onChange={e => handleFileUpload(e)} className="w-full text-xs" />
              </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-3 text-slate-500 font-bold border rounded-xl">Batal</button>
                <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {visibleTasks.map(task => {
        const userSubmission = task.submissions.find(s => s.userId === user.id);
        return (
          <div key={task.id} className="bg-white rounded-2xl shadow-sm border p-4 space-y-3">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-slate-800">{task.title}</h3>
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-indigo-500 mt-1 uppercase tracking-wider">
                  <Clock size={12} />
                  <span>{task.deadlineDate} • {task.deadlineTime}</span>
                </div>
              </div>
              {(user.role === Role.ADMIN || user.role === Role.PEMBIMBING) && (
                <div className="flex gap-2">
                  <button onClick={() => deleteTask(task.id)} className="p-1.5 text-slate-400 hover:text-red-500"><Trash2 size={16}/></button>
                </div>
              )}
            </div>

            <p className="text-sm text-slate-600 line-clamp-2">{task.description}</p>

            <div className="flex gap-2 pt-1 overflow-x-auto no-scrollbar">
              {task.collectionLink && (
                <a href={task.collectionLink} target="_blank" className="flex items-center gap-1 px-3 py-1 bg-slate-100 rounded-full text-[10px] font-bold text-slate-600 whitespace-nowrap">
                  <LinkIcon size={12} /> LINK
                </a>
              )}
              {task.pdfOrImage && (
                <button className="flex items-center gap-1 px-3 py-1 bg-slate-100 rounded-full text-[10px] font-bold text-slate-600 whitespace-nowrap">
                  <FileText size={12} /> FILE
                </button>
              )}
            </div>

            <div className="pt-2 border-t flex justify-between items-center">
              {user.role === Role.ANGGOTA ? (
                userSubmission ? (
                  <div className="flex items-center gap-2 text-green-600 font-bold text-xs">
                    <CheckCircle2 size={16} /> 
                    {userSubmission.grade ? `Nilai: ${userSubmission.grade}/100` : 'Sudah Dikumpulkan'}
                  </div>
                ) : (
                  <button onClick={() => setSubmittingTask(task.id)} className="bg-indigo-50 text-indigo-600 px-4 py-2 rounded-xl text-xs font-bold w-full">Kumpulkan Sekarang</button>
                )
              ) : (
                <button onClick={() => setActiveTask(activeTask?.id === task.id ? null : task)} className="text-indigo-600 font-bold text-xs flex items-center gap-1">
                  {task.submissions.length} Pengumpulan
                  <ChevronRight size={14} className={`transform transition ${activeTask?.id === task.id ? 'rotate-90' : ''}`} />
                </button>
              )}
            </div>

            {/* Submissions List for Admin/Mentor */}
            {activeTask?.id === task.id && (user.role === Role.ADMIN || user.role === Role.PEMBIMBING) && (
              <div className="pt-4 space-y-3">
                {task.submissions.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-2">Belum ada yang mengumpulkan.</p>
                ) : (
                  task.submissions.map((sub, idx) => (
                    <div key={idx} className="bg-slate-50 rounded-xl p-3 border">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-bold">{sub.userName}</span>
                        <span className="text-[10px] text-slate-400">{new Date(sub.submittedAt).toLocaleTimeString()}</span>
                      </div>
                      <div className="flex gap-2">
                        <button className="flex-1 bg-white border py-2 rounded-lg text-[10px] font-bold">Lihat File</button>
                        <button onClick={() => setGradingTask({taskId: task.id, submissionIdx: idx})} className="flex-1 bg-indigo-600 text-white py-2 rounded-lg text-[10px] font-bold">
                          {sub.grade !== undefined ? `Nilai: ${sub.grade}` : 'Beri Nilai'}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        );
      })}

      {/* Submission Modal for Member */}
      {submittingTask && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6">
            <h3 className="text-lg font-bold mb-4">Pengumpulan Tugas</h3>
            <div className="space-y-4">
              <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-indigo-400 transition-colors">
                <Upload className="text-slate-400" />
                <span className="text-xs text-slate-500">Pilih File (PDF/Gambar)</span>
                <input type="file" className="hidden" id="sub-file" onChange={e => handleFileUpload(e, true)} />
                <label htmlFor="sub-file" className="absolute inset-0 cursor-pointer"></label>
              </div>
              {submissionData.fileUrl && <div className="text-xs text-green-600 font-bold text-center">File terpilih!</div>}
              <textarea placeholder="Catatan tambahan (Opsional)" className="w-full p-3 rounded-xl bg-slate-50 border text-sm" />
              <div className="flex gap-2">
                <button onClick={() => setSubmittingTask(null)} className="flex-1 py-3 text-slate-500 font-bold border rounded-xl">Batal</button>
                <button onClick={() => submitTask(submittingTask)} className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl">Kirim</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grading Modal */}
      {gradingTask && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-sm rounded-3xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-bold">Beri Nilai & Saran</h3>
              <button 
                onClick={() => {
                  const t = tasks.find(t => t.id === gradingTask.taskId);
                  const s = t?.submissions[gradingTask.submissionIdx];
                  if (t && s) requestAiAdvice(t, s);
                }}
                disabled={loadingAdvice}
                className="text-xs bg-amber-50 text-amber-600 px-2 py-1 rounded-full font-bold flex items-center gap-1 border border-amber-200"
              >
                <Star size={12} fill="currentColor" /> {loadingAdvice ? 'Mikir...' : 'Saran AI'}
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 mb-1 block">Nilai (0-100)</label>
                <input type="number" className="w-full p-3 rounded-xl bg-slate-50 border" value={gradingData.grade} onChange={e => setGradingData({...gradingData, grade: parseInt(e.target.value) || 0})} />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 mb-1 block">Saran/Feedback</label>
                <textarea className="w-full p-3 rounded-xl bg-slate-50 border h-24 text-sm" value={gradingData.feedback} onChange={e => setGradingData({...gradingData, feedback: e.target.value})} />
              </div>
              <div className="flex gap-2">
                <button onClick={() => setGradingTask(null)} className="flex-1 py-3 text-slate-500 font-bold border rounded-xl">Batal</button>
                <button onClick={saveGrade} className="flex-1 py-3 bg-indigo-600 text-white font-bold rounded-xl">Simpan</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Tasks;
