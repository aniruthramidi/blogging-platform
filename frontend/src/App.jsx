import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { PostCard } from './components/PostCard';
import { Pagination } from './components/Pagination';
import { AuthModal } from './components/AuthModal';
import { PostModal } from './components/PostModal';
import { PostDetailModal } from './components/PostDetailModal';
import { useAuth } from './context/AuthContext';
import { api } from './services/api';
import { Search, Tag, Sparkles, Filter, RefreshCw, Layers } from 'lucide-react';

export function App() {
  const { isAuthenticated } = useAuth();
  
  // Post List State
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modals state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  
  const [postModalOpen, setPostModalOpen] = useState(false);
  const [postToEdit, setPostToEdit] = useState(null);

  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getPosts({
        page,
        limit: 6,
        search,
        tag: selectedTag
      });
      setPosts(res.data.posts || []);
      setPagination(res.pagination || null);
    } catch (err) {
      setError(err.message || 'Failed to load posts');
    } finally {
      setLoading(false);
    }
  }, [page, search, selectedTag]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handleOpenAuth = (mode = 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleOpenCreatePost = () => {
    if (!isAuthenticated) {
      handleOpenAuth('login');
      return;
    }
    setPostToEdit(null);
    setPostModalOpen(true);
  };

  const handleOpenEditPost = (post) => {
    setPostToEdit(post);
    setPostModalOpen(true);
  };

  const handleDeletePost = async (postId) => {
    if (window.confirm('Are you sure you want to delete this blog post?')) {
      try {
        await api.deletePost(postId);
        fetchPosts();
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const handleViewPost = (post) => {
    setSelectedPost(post);
    setDetailModalOpen(true);
  };

  const popularTags = ['nodejs', 'express', 'mongodb', 'zod', 'security', 'architecture', 'react'];

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white">
      
      {/* Header / Navbar */}
      <Navbar
        onOpenAuth={handleOpenAuth}
        onOpenCreatePost={handleOpenCreatePost}
      />

      {/* Hero Header Section */}
      <section className="relative overflow-hidden pt-12 pb-8 px-4 sm:px-6 lg:px-8 border-b border-slate-900/60 bg-gradient-to-b from-slate-900/40 via-slate-950 to-slate-950">
        <div className="max-w-7xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-indigo-950/80 border border-indigo-800/60 text-indigo-300 mb-4 shadow-inner">
            <Layers className="h-3.5 w-3.5 text-indigo-400" />
            <span>Node.js Backend Best Practices Architecture</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white mb-4">
            Production-Grade <span className="gradient-text">Developer Log</span> & Blog
          </h1>

          <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-400 leading-relaxed mb-8">
            Built with strict Error Handling, Zod Request Validation, Mongoose ODM Safety, Helmet Security, Structured Logging, and Graceful Shutdown handlers.
          </p>

          {/* Search & Tag Filter Bar */}
          <div className="max-w-3xl mx-auto space-y-4">
            <div className="relative">
              <Search className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search blog posts by title, content, or tag..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full bg-slate-900/90 border border-slate-800 rounded-2xl pl-12 pr-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 shadow-xl transition-all"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-4 top-3.5 text-xs text-slate-400 hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Tags Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs text-slate-400 flex items-center gap-1 mr-1">
                <Filter className="h-3 w-3" /> Filter by tag:
              </span>
              <button
                onClick={() => {
                  setSelectedTag('');
                  setPage(1);
                }}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all ${
                  selectedTag === ''
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                All Posts
              </button>
              {popularTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => {
                    setSelectedTag(selectedTag === tag ? '' : tag);
                    setPage(1);
                  }}
                  className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium transition-all ${
                    selectedTag === tag
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                      : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                  }`}
                >
                  <Tag className="h-3 w-3" />
                  {tag}
                </button>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* Main Content Grid */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Active Filter Header */}
        {(search || selectedTag) && (
          <div className="flex items-center justify-between bg-slate-900/60 border border-slate-800 rounded-2xl p-4 mb-6">
            <div className="text-sm text-slate-300 flex items-center gap-2">
              <span>Filtering by:</span>
              {search && <span className="font-semibold text-indigo-400">"{search}"</span>}
              {selectedTag && <span className="px-2.5 py-0.5 rounded-full bg-indigo-950 border border-indigo-800 text-indigo-300 text-xs">tag: {selectedTag}</span>}
            </div>
            <button
              onClick={() => {
                setSearch('');
                setSelectedTag('');
                setPage(1);
              }}
              className="text-xs text-indigo-400 hover:underline flex items-center gap-1 font-medium"
            >
              <RefreshCw className="h-3 w-3" /> Reset Filters
            </button>
          </div>
        )}

        {/* Loading State */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="glass-card rounded-2xl p-6 h-64 animate-pulse flex flex-col justify-between">
                <div>
                  <div className="h-4 bg-slate-800 rounded w-1/3 mb-4"></div>
                  <div className="h-6 bg-slate-800 rounded w-3/4 mb-3"></div>
                  <div className="h-4 bg-slate-800 rounded w-full mb-2"></div>
                  <div className="h-4 bg-slate-800 rounded w-2/3"></div>
                </div>
                <div className="h-4 bg-slate-800 rounded w-1/2 pt-4"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="glass-card rounded-2xl p-8 text-center max-w-md mx-auto my-12 border-rose-900/50">
            <h3 className="text-lg font-bold text-rose-400 mb-2">Unable to Load Posts</h3>
            <p className="text-xs text-slate-400 mb-4">{error}</p>
            <button
              onClick={fetchPosts}
              className="px-4 py-2 rounded-xl gradient-btn text-xs font-semibold text-white"
            >
              Retry Connection
            </button>
          </div>
        ) : posts.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center max-w-lg mx-auto my-12 border-slate-800">
            <div className="inline-flex h-14 w-14 rounded-2xl bg-indigo-950/60 border border-indigo-800/60 items-center justify-center text-indigo-400 mb-4">
              <Sparkles className="h-7 w-7" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No Blog Posts Found</h3>
            <p className="text-sm text-slate-400 mb-6">
              {search || selectedTag
                ? 'No articles match your active search or tag filters.'
                : 'Be the first developer to publish an article!'}
            </p>
            {isAuthenticated ? (
              <button
                onClick={handleOpenCreatePost}
                className="px-6 py-2.5 rounded-xl gradient-btn text-sm font-semibold text-white shadow-lg shadow-indigo-600/30"
              >
                Create Blog Post
              </button>
            ) : (
              <button
                onClick={() => handleOpenAuth('register')}
                className="px-6 py-2.5 rounded-xl gradient-btn text-sm font-semibold text-white shadow-lg shadow-indigo-600/30"
              >
                Sign Up to Write
              </button>
            )}
          </div>
        ) : (
          <div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {posts.map((post) => (
                <PostCard
                  key={post._id}
                  post={post}
                  onClick={handleViewPost}
                  onEdit={handleOpenEditPost}
                  onDelete={handleDeletePost}
                  onSelectTag={(tag) => {
                    setSelectedTag(tag);
                    setPage(1);
                  }}
                />
              ))}
            </div>

            {/* Pagination controls */}
            <Pagination
              pagination={pagination}
              onPageChange={(newPage) => setPage(newPage)}
            />
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-8 px-4 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© 2026 DevLog Blogging Platform — Built with Node.js Backend Best Practices</p>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Async Try/Catch</span>
            <span>•</span>
            <span>Zod Validation</span>
            <span>•</span>
            <span>Helmet & CORS</span>
            <span>•</span>
            <span>Graceful Shutdown</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authMode}
      />

      <PostModal
        isOpen={postModalOpen}
        onClose={() => setPostModalOpen(false)}
        postToEdit={postToEdit}
        onPostSaved={fetchPosts}
      />

      <PostDetailModal
        isOpen={detailModalOpen}
        onClose={() => setDetailModalOpen(false)}
        post={selectedPost}
        onOpenAuth={handleOpenAuth}
      />

    </div>
  );
}
