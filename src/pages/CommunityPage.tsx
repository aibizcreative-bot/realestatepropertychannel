import { useState } from 'react';
import { Heart, MessageSquare, Flag, Trash2, Plus, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { CommunityComment, CommunityPost } from '../types';
import {
  adminModerateCommunityPost,
  createCommunityComment,
  createCommunityPost,
  listCommunityComments,
  reportCommunityPost,
  toggleCommunityLike,
} from '../lib/firestoreService';

export function CommunityPage() {
  const { communityPosts, firebaseUser, account, navigate, refreshPublicData } = useApp();

  const [showComposer, setShowComposer] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [openCommentsPostId, setOpenCommentsPostId] = useState<string | null>(null);
  const [commentsByPost, setCommentsByPost] = useState<Record<string, CommunityComment[]>>({});
  const [commentInput, setCommentInput] = useState('');
  const [reportingPostId, setReportingPostId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  async function handlePublishPost(e: React.FormEvent) {
    e.preventDefault();
    if (!firebaseUser || !account) {
      navigate('/login');
      return;
    }
    setSubmitting(true);
    try {
      await createCommunityPost({
        authorId: firebaseUser.uid,
        authorName: account.fullName,
        title: title.trim() || undefined,
        content: content.trim(),
        imageUrl: imageUrl.trim() || undefined,
        isSampleData: false,
      });
      await refreshPublicData();
      setShowComposer(false);
      setTitle('');
      setContent('');
      setImageUrl('');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleLike(post: CommunityPost) {
    if (!firebaseUser) {
      navigate('/login');
      return;
    }
    const already = likedIds.includes(post.id);
    setLikedIds((prev) => (already ? prev.filter((id) => id !== post.id) : [...prev, post.id]));
    if (!post.isSampleData) {
      await toggleCommunityLike(post.id, post.likesCount, already ? -1 : 1).catch(() => {});
      await refreshPublicData();
    }
  }

  async function toggleComments(postId: string) {
    if (openCommentsPostId === postId) {
      setOpenCommentsPostId(null);
      return;
    }
    setOpenCommentsPostId(postId);
    const list = await listCommunityComments(postId).catch(() => []);
    setCommentsByPost((prev) => ({ ...prev, [postId]: list }));
  }

  async function handleAddComment(e: React.FormEvent, postId: string) {
    e.preventDefault();
    if (!firebaseUser || !account) {
      navigate('/login');
      return;
    }
    if (!commentInput.trim()) return;
    const created = await createCommunityComment({
      postId,
      userId: firebaseUser.uid,
      authorName: account.fullName,
      body: commentInput.trim(),
    });
    setCommentsByPost((prev) => ({
      ...prev,
      [postId]: [...(prev[postId] || []), created],
    }));
    setCommentInput('');
  }

  async function handleReportSubmit(e: React.FormEvent, postId: string) {
    e.preventDefault();
    if (!firebaseUser) {
      navigate('/login');
      return;
    }
    if (reportReason.trim().length < 3) return;
    await reportCommunityPost(postId, firebaseUser.uid, reportReason.trim());
    setReportingPostId(null);
    setReportReason('');
    setFeedback('Report submitted to platform moderators.');
  }

  async function handleAdminRemove(postId: string) {
    if (account?.role !== 'super_admin') return;
    await adminModerateCommunityPost(postId, true);
    await refreshPublicData();
  }

  return (
    <div className="min-h-screen bg-[#F5F8FF] pb-24 md:pb-12">
      <div className="bg-[#071B45] text-white py-10">
        <div className="mx-auto max-w-5xl px-4 lg:px-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-300">
              Buyers, Brokers &amp; Developers
            </p>
            <h1 className="mt-1 text-2xl sm:text-4xl font-extrabold">Real Estate Community</h1>
            <p className="mt-1 text-sm text-blue-100">
              Share buying checklists, market insights, subdivision updates, and verified property questions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => (firebaseUser ? setShowComposer(!showComposer) : navigate('/login'))}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1677F2] px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-500 shrink-0"
          >
            <Plus className="h-4 w-4" /> Create Discussion Post
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-8 lg:px-6 space-y-6">
        {feedback && (
          <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-3 text-xs font-semibold text-[#0646B8]">
            {feedback}
          </div>
        )}

        {showComposer && firebaseUser && (
          <form
            onSubmit={handlePublishPost}
            className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4"
          >
            <h2 className="text-base font-extrabold text-[#071B45]">New Community Post</h2>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Post Headline (Optional)"
              className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
            />
            <textarea
              required
              minLength={5}
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share property insights, financing tips, or ask a question..."
              className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
            />
            <input
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="Optional Image URL (https://...)"
              className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-[#0646B8] px-5 py-2 text-xs font-bold text-white"
              >
                {submitting ? 'Posting...' : 'Publish Post'}
              </button>
            </div>
          </form>
        )}

        <div className="space-y-5">
          {communityPosts.map((post) => {
            const isLiked = likedIds.includes(post.id);
            const postComments = commentsByPost[post.id] || [];
            return (
              <article
                key={post.id}
                className="rounded-2xl bg-white border border-slate-200/90 overflow-hidden"
              >
                <div className="p-6 space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-extrabold text-[#071B45]">{post.authorName}</p>
                      <p className="text-[11px] text-slate-500">
                        {new Date(post.createdAt).toLocaleDateString('en-PH', { dateStyle: 'medium' })}
                        {post.isSampleData && (
                          <span className="ml-2 font-bold text-[#E51B2A]">· SAMPLE DATA</span>
                        )}
                      </p>
                    </div>
                    {account?.role === 'super_admin' && !post.isSampleData && (
                      <button
                        type="button"
                        onClick={() => handleAdminRemove(post.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-bold text-[#E51B2A] hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    )}
                  </div>

                  {post.title && <h2 className="text-lg font-extrabold text-[#071B45]">{post.title}</h2>}
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{post.content}</p>

                  {post.imageUrl && (
                    <div className="overflow-hidden rounded-xl border border-slate-100 max-h-80">
                      <img
                        src={post.imageUrl}
                        alt={post.title || 'Community property update'}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-slate-100 text-xs font-bold text-slate-600">
                    <button
                      type="button"
                      onClick={() => handleToggleLike(post)}
                      className={`inline-flex items-center gap-1.5 tabular-nums ${
                        isLiked ? 'text-[#E51B2A]' : 'hover:text-[#0646B8]'
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${isLiked ? 'fill-[#E51B2A]' : ''}`} />
                      {post.likesCount + (isLiked ? 1 : 0)} Likes
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleComments(post.id)}
                      className="inline-flex items-center gap-1.5 hover:text-[#0646B8]"
                    >
                      <MessageSquare className="h-4 w-4" /> Comments
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        firebaseUser
                          ? setReportingPostId(reportingPostId === post.id ? null : post.id)
                          : navigate('/login')
                      }
                      className="inline-flex items-center gap-1.5 text-slate-400 hover:text-[#E51B2A] ml-auto"
                    >
                      <Flag className="h-3.5 w-3.5" /> Report
                    </button>
                  </div>

                  {reportingPostId === post.id && (
                    <form
                      onSubmit={(e) => handleReportSubmit(e, post.id)}
                      className="flex gap-2 pt-2"
                    >
                      <input
                        required
                        minLength={3}
                        value={reportReason}
                        onChange={(e) => setReportReason(e.target.value)}
                        placeholder="Reason for reporting this post..."
                        className="flex-1 rounded-lg border border-red-200 bg-red-50/40 px-3 py-1.5 text-xs"
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-[#E51B2A] px-3 py-1.5 text-xs font-bold text-white"
                      >
                        Submit Report
                      </button>
                    </form>
                  )}

                  {openCommentsPostId === post.id && (
                    <div className="pt-3 border-t border-slate-100 space-y-3">
                      {postComments.map((c) => (
                        <div key={c.id} className="rounded-lg bg-[#F5F8FF] p-3 text-xs">
                          <span className="font-bold text-[#071B45]">{c.authorName}: </span>
                          <span className="text-slate-700">{c.body}</span>
                        </div>
                      ))}
                      <form onSubmit={(e) => handleAddComment(e, post.id)} className="flex gap-2">
                        <input
                          value={commentInput}
                          onChange={(e) => setCommentInput(e.target.value)}
                          placeholder={firebaseUser ? 'Write a comment...' : 'Sign in to reply...'}
                          className="flex-1 rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0646B8] px-3 py-2 text-xs font-bold text-white"
                        >
                          <Send className="h-3.5 w-3.5" /> Reply
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
