
import React, { useState } from 'react';
import { User, Post, Comment } from '../types';
import { Heart, MessageCircle, Send, Image as ImageIcon, MoreHorizontal } from 'lucide-react';

interface FeedProps {
  user: User;
  posts: Post[];
  setPosts: React.Dispatch<React.SetStateAction<Post[]>>;
}

const Feed: React.FC<FeedProps> = ({ user, posts, setPosts }) => {
  const [newPostText, setNewPostText] = useState('');
  const [newPostImage, setNewPostImage] = useState<string | null>(null);
  const [showComments, setShowComments] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewPostImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const createPost = () => {
    if (!newPostText && !newPostImage) return;
    const newPost: Post = {
      id: Math.random().toString(36).substr(2, 9),
      authorId: user.id,
      authorName: user.fullName,
      text: newPostText,
      image: newPostImage || undefined,
      likes: [],
      comments: [],
      createdAt: Date.now()
    };
    setPosts([newPost, ...posts]);
    setNewPostText('');
    setNewPostImage(null);
  };

  const toggleLike = (postId: string) => {
    setPosts(posts.map(p => {
      if (p.id === postId) {
        const liked = p.likes.includes(user.id);
        return {
          ...p,
          likes: liked ? p.likes.filter(id => id !== user.id) : [...p.likes, user.id]
        };
      }
      return p;
    }));
  };

  const addComment = (postId: string) => {
    if (!commentText) return;
    setPosts(posts.map(p => {
      if (p.id === postId) {
        const newComment: Comment = {
          id: Math.random().toString(36).substr(2, 9),
          authorName: user.fullName,
          text: commentText,
          createdAt: Date.now()
        };
        return { ...p, comments: [...p.comments, newComment] };
      }
      return p;
    }));
    setCommentText('');
  };

  return (
    <div className="p-4 space-y-4">
      {/* Create Post Card */}
      <div className="bg-white rounded-2xl shadow-sm p-4 border border-slate-100">
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-600 shrink-0">
            {user.fullName[0]}
          </div>
          <div className="flex-1 space-y-3">
            <textarea
              placeholder={`Apa yang kamu pikirkan, ${user.fullName.split(' ')[0]}?`}
              className="w-full p-2 bg-slate-50 border-none rounded-xl text-sm focus:ring-0 resize-none min-h-[80px]"
              value={newPostText}
              onChange={(e) => setNewPostText(e.target.value)}
            />
            {newPostImage && (
              <div className="relative">
                <img src={newPostImage} alt="Preview" className="rounded-xl w-full max-h-48 object-cover border" />
                <button 
                  onClick={() => setNewPostImage(null)}
                  className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-1"
                >
                  <MoreHorizontal size={16} />
                </button>
              </div>
            )}
            <div className="flex justify-between items-center pt-2">
              <label className="flex items-center gap-2 text-slate-500 hover:text-indigo-600 cursor-pointer transition-colors">
                <ImageIcon size={20} />
                <span className="text-sm font-medium">Gambar</span>
                <input type="file" hidden accept="image/*" onChange={handleImageUpload} />
              </label>
              <button 
                onClick={createPost}
                disabled={!newPostText && !newPostImage}
                className="bg-indigo-600 text-white px-5 py-2 rounded-xl text-sm font-bold shadow-md shadow-indigo-100 disabled:opacity-50"
              >
                Posting
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Post List */}
      {posts.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-slate-400">Belum ada kiriman. Jadilah yang pertama!</p>
        </div>
      ) : (
        posts.map(post => (
          <div key={post.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-600">
                {post.authorName[0]}
              </div>
              <div>
                <h4 className="font-bold text-slate-800 text-sm">{post.authorName}</h4>
                <p className="text-[10px] text-slate-400">{new Date(post.createdAt).toLocaleString('id-ID')}</p>
              </div>
            </div>
            
            <div className="px-4 pb-3">
              <p className="text-slate-700 text-sm whitespace-pre-line">{post.text}</p>
            </div>

            {post.image && (
              <img src={post.image} alt="Post content" className="w-full max-h-96 object-cover border-y" />
            )}

            <div className="p-2 px-4 flex items-center gap-6 border-t border-slate-50">
              <button 
                onClick={() => toggleLike(post.id)}
                className={`flex items-center gap-1.5 py-2 transition-colors ${post.likes.includes(user.id) ? 'text-red-500' : 'text-slate-500'}`}
              >
                <Heart size={18} fill={post.likes.includes(user.id) ? "currentColor" : "none"} />
                <span className="text-sm font-semibold">{post.likes.length}</span>
              </button>
              <button 
                onClick={() => setShowComments(showComments === post.id ? null : post.id)}
                className="flex items-center gap-1.5 py-2 text-slate-500"
              >
                <MessageCircle size={18} />
                <span className="text-sm font-semibold">{post.comments.length}</span>
              </button>
            </div>

            {showComments === post.id && (
              <div className="bg-slate-50 p-4 space-y-3 border-t">
                {post.comments.map(c => (
                  <div key={c.id} className="flex gap-2">
                    <div className="w-6 h-6 rounded-full bg-slate-200 shrink-0 flex items-center justify-center text-[10px] font-bold">
                      {c.authorName[0]}
                    </div>
                    <div className="bg-white p-2 px-3 rounded-2xl shadow-sm text-xs flex-1">
                      <p className="font-bold text-slate-800 mb-0.5">{c.authorName}</p>
                      <p className="text-slate-600">{c.text}</p>
                    </div>
                  </div>
                ))}
                <div className="flex gap-2 items-center">
                  <input
                    placeholder="Tulis komentar..."
                    className="flex-1 bg-white border border-slate-200 px-4 py-2 rounded-full text-xs outline-none focus:ring-1 focus:ring-indigo-500"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                  />
                  <button 
                    onClick={() => addComment(post.id)}
                    className="p-2 text-indigo-600"
                  >
                    <Send size={16} />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default Feed;
