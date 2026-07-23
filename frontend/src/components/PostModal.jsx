import React, { useState, useEffect } from 'react';
import { X, Tag, AlertCircle } from 'lucide-react';
import { api } from '../services/api';

export const PostModal = ({ isOpen, onClose, postToEdit, onPostSaved }) => {
  const [formData, setFormData] = useState({ title: '', content: '', tags: '' });
  const [error, setError] = useState(null);
  const [validationDetails, setValidationDetails] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (postToEdit) {
      setFormData({
        title: postToEdit.title || '',
        content: postToEdit.content || '',
        tags: postToEdit.tags ? postToEdit.tags.join(', ') : ''
      });
    } else {
      setFormData({ title: '', content: '', tags: '' });
    }
    setError(null);
    setValidationDetails([]);
  }, [postToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setValidationDetails([]);
    setSubmitting(true);

    const tagsArray = formData.tags
      .split(',')
      .map(t => t.trim().toLowerCase())
      .filter(t => t.length > 0);

    const payload = {
      title: formData.title,
      content: formData.content,
      tags: tagsArray
    };

    try {
      if (postToEdit) {
        await api.updatePost(postToEdit._id, payload);
      } else {
        await api.createPost(payload);
      }
      onPostSaved();
      onClose();
    } catch (err) {
      setError(err.message);
      if (err.details) {
        setValidationDetails(err.details);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="glass-card w-full max-w-2xl rounded-3xl p-6 sm:p-8 relative shadow-2xl border border-slate-800">
        
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-900 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        <h2 className="text-2xl font-bold text-white mb-1">
          {postToEdit ? 'Edit Blog Post' : 'Create New Blog Post'}
        </h2>
        <p className="text-xs text-slate-400 mb-6">
          Publish clean, technical content with structured tags
        </p>

        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-rose-950/50 border border-rose-800/50 text-rose-300 text-xs flex items-start gap-2.5">
            <AlertCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">{error}</p>
              {validationDetails.length > 0 && (
                <ul className="mt-1 list-disc list-inside space-y-0.5 text-rose-400">
                  {validationDetails.map((v, i) => (
                    <li key={i}>{v.field}: {v.message}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Post Title</label>
            <input
              type="text"
              required
              placeholder="e.g., Building Resilient Microservices in Node.js"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Tags (Comma-separated)</label>
            <div className="relative">
              <Tag className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="nodejs, express, mongodb, security"
                value={formData.tags}
                onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                className="w-full bg-slate-900/90 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">Content (Markdown supported)</label>
            <textarea
              required
              rows={8}
              placeholder="Write your article content here..."
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-4 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all resize-y"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-900 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="gradient-btn px-6 py-2.5 rounded-xl text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : postToEdit ? 'Update Post' : 'Publish Article'}
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
