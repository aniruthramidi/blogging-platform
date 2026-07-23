import React from 'react';
import { Calendar, User, Tag, MessageSquare, Edit3, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const PostCard = ({ post, onClick, onEdit, onDelete, onSelectTag }) => {
  const { user } = useAuth();
  const isOwner = user && post.author && (user._id === post.author._id || user.id === post.author._id);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <article className="glass-card glass-card-hover rounded-2xl p-6 flex flex-col justify-between cursor-pointer group">
      <div>
        {/* Header Metadata */}
        <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-3">
          <div className="flex items-center gap-2">
            <span className="h-6 w-6 rounded-full bg-indigo-950 border border-indigo-800 text-indigo-400 font-bold flex items-center justify-center text-[10px]">
              {post.author?.username?.charAt(0).toUpperCase() || 'A'}
            </span>
            <span className="font-medium text-slate-300">{post.author?.username || 'Anonymous'}</span>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-slate-500" />
              <span>{formatDate(post.createdAt)}</span>
            </div>

            {isOwner && (
              <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => onEdit(post)}
                  className="p-1 text-slate-400 hover:text-indigo-400 hover:bg-slate-900 rounded transition-colors"
                  title="Edit Post"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => onDelete(post._id)}
                  className="p-1 text-slate-400 hover:text-rose-400 hover:bg-slate-900 rounded transition-colors"
                  title="Delete Post"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Post Title */}
        <h2
          onClick={() => onClick(post)}
          className="text-xl font-bold text-white group-hover:text-indigo-400 transition-colors line-clamp-2 mb-2"
        >
          {post.title}
        </h2>

        {/* Post Content Excerpt */}
        <p
          onClick={() => onClick(post)}
          className="text-sm text-slate-400 line-clamp-3 mb-4 leading-relaxed"
        >
          {post.content}
        </p>
      </div>

      <div>
        {/* Tags & Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-slate-800/80">
          <div className="flex flex-wrap gap-1.5">
            {post.tags && post.tags.map((tag, idx) => (
              <span
                key={idx}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectTag(tag);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-900 border border-slate-800 text-indigo-300 hover:border-indigo-500/50 hover:bg-indigo-950/40 transition-colors"
              >
                <Tag className="h-3 w-3" />
                {tag}
              </span>
            ))}
          </div>

          <div
            onClick={() => onClick(post)}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-indigo-400 transition-colors ml-auto"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Comments</span>
          </div>
        </div>
      </div>
    </article>
  );
};
