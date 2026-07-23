import React, { useState, useEffect } from 'react';
import { X, Calendar, User, Tag, MessageSquare, Send, Trash2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export const PostDetailModal = ({ isOpen, onClose, post, onOpenAuth }) => {
  const { user, isAuthenticated } = useAuth();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (post && isOpen) {
      loadComments();
    }
  }, [post, isOpen]);

  if (!isOpen || !post) return null;

  const loadComments = async () => {
    setLoadingComments(true);
    try {
      const res = await api.getComments(post._id);
      setComments(res.data.comments || []);
    } catch (err) {
      console.error('Failed to load comments:', err);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    setError(null);
    setSubmittingComment(true);

    try {
      const res = await api.addComment(post._id, { content: newComment.trim() });
      setComments([res.data.comment, ...comments]);
      setNewComment('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.deleteComment(post._id, commentId);
      setComments(comments.filter(c => c._id !== commentId));
    } catch (err) {
      setError(err.message);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="glass-card w-full max-w-3xl rounded-3xl p-6 sm:p-8 relative shadow-2xl border border-slate-800 my-8 max-h-[90vh] flex flex-col">
        
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-900 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Scrollable Content */}
        <div className="overflow-y-auto pr-2 space-y-6 flex-1">
          
          {/* Post Header */}
          <div>
            <div className="flex items-center gap-3 text-xs text-slate-400 mb-3">
              <div className="flex items-center gap-2">
                <span className="h-7 w-7 rounded-full bg-indigo-900/60 border border-indigo-700/50 text-indigo-300 font-bold flex items-center justify-center text-xs">
                  {post.author?.username?.charAt(0).toUpperCase() || 'A'}
                </span>
                <span className="font-semibold text-slate-200">{post.author?.username}</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5 text-slate-500" />
                <span>{formatDate(post.createdAt)}</span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight mb-4">
              {post.title}
            </h1>

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-6">
                {post.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-slate-900 border border-slate-800 text-indigo-300"
                  >
                    <Tag className="h-3 w-3" />
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Post Body */}
          <div className="prose prose-invert max-w-none text-slate-300 leading-relaxed space-y-4 border-t border-b border-slate-800/80 py-6 text-sm sm:text-base whitespace-pre-line">
            {post.content}
          </div>

          {/* Comments Section */}
          <div className="pt-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-indigo-400" />
                <span>Comments ({comments.length})</span>
              </h3>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-950/50 border border-rose-800/50 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-rose-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Add Comment Form */}
            {isAuthenticated ? (
              <form onSubmit={handleAddComment} className="mb-6">
                <div className="relative">
                  <textarea
                    rows={3}
                    placeholder="Write a constructive comment..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl p-4 pr-12 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all resize-none"
                  />
                  <button
                    type="submit"
                    disabled={submittingComment || !newComment.trim()}
                    className="absolute right-3 bottom-3 p-2 rounded-xl gradient-btn text-white disabled:opacity-40 transition-all"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </form>
            ) : (
              <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-center mb-6">
                <p className="text-xs text-slate-400 mb-2">Sign in to leave a comment on this post</p>
                <button
                  onClick={() => onOpenAuth('login')}
                  className="px-4 py-1.5 rounded-xl gradient-btn text-xs font-semibold text-white"
                >
                  Log In / Sign Up
                </button>
              </div>
            )}

            {/* Comments List */}
            {loadingComments ? (
              <div className="text-center py-6 text-xs text-slate-500">Loading comments...</div>
            ) : comments.length === 0 ? (
              <div className="text-center py-6 text-xs text-slate-500 italic">No comments yet. Be the first to comment!</div>
            ) : (
              <div className="space-y-3">
                {comments.map((comment) => {
                  const canDelete = user && (user._id === comment.author?._id || user._id === post.author?._id);
                  return (
                    <div key={comment._id} className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/80 flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
                          <span className="font-semibold text-slate-200">{comment.author?.username || 'Anonymous'}</span>
                          <span>•</span>
                          <span>{formatDate(comment.createdAt)}</span>
                        </div>
                        <p className="text-sm text-slate-300 leading-normal">{comment.content}</p>
                      </div>

                      {canDelete && (
                        <button
                          onClick={() => handleDeleteComment(comment._id)}
                          className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition-colors"
                          title="Delete Comment"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
