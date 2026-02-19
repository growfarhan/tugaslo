
import React, { useState, useRef, useEffect } from 'react';
import { User, Message, Role } from '../types';
import { Send, Image as ImageIcon, Smile } from 'lucide-react';

interface MessagesProps {
  user: User;
  messages: Message[];
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
}

const Messages: React.FC<MessagesProps> = ({ user, messages, setMessages }) => {
  const [text, setText] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!text && !image) return;

    const newMessage: Message = {
      id: Math.random().toString(36).substr(2, 9),
      senderId: user.id,
      senderName: user.fullName,
      senderRole: user.role,
      text: text || undefined,
      image: image || undefined,
      timestamp: Date.now()
    };

    setMessages([...messages, newMessage]);
    setText('');
    setImage(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)]">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-2 opacity-60">
            <div className="bg-indigo-50 p-4 rounded-full">
              <Send size={32} className="text-indigo-200" />
            </div>
            <p className="text-sm">Belum ada percakapan. Mulai diskusi!</p>
          </div>
        ) : (
          messages.map((msg, idx) => {
            const isMe = msg.senderId === user.id;
            return (
              <div key={msg.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                {!isMe && (
                  <span className="text-[10px] font-bold text-slate-500 mb-1 ml-2">
                    {msg.senderName} <span className="opacity-50">• {msg.senderRole}</span>
                  </span>
                )}
                <div className={`max-w-[80%] rounded-2xl p-3 shadow-sm ${isMe ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white border rounded-tl-none'}`}>
                  {msg.image && <img src={msg.image} className="rounded-lg mb-2 w-full" alt="Chat" />}
                  {msg.text && <p className="text-sm leading-relaxed">{msg.text}</p>}
                  <p className={`text-[8px] mt-1 text-right ${isMe ? 'text-indigo-200' : 'text-slate-400'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t sticky bottom-0">
        {image && (
          <div className="mb-2 p-2 bg-slate-100 rounded-xl relative inline-block">
            <img src={image} className="h-20 rounded-lg" alt="Preview" />
            <button onClick={() => setImage(null)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5">
              <ImageIcon size={12} />
            </button>
          </div>
        )}
        <form onSubmit={sendMessage} className="flex items-center gap-2">
          <label className="p-2 text-slate-400 hover:text-indigo-600 cursor-pointer">
            <ImageIcon size={20} />
            <input type="file" hidden accept="image/*" onChange={handleImageUpload} />
          </label>
          <input
            placeholder="Ketik pesan..."
            className="flex-1 bg-slate-50 border-none rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            value={text}
            onChange={e => setText(e.target.value)}
          />
          <button 
            type="submit"
            className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-200 active:scale-90 transition-all"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Messages;
