import { useEffect, useState } from 'react';
import { Play, Heart, MessageSquare, Plus, Search, Video, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { VIDEO_CATEGORIES, type PropertyVideo, type VideoComment } from '../types';
import {
  createPropertyVideo,
  createVideoComment,
  listVideoComments,
  toggleVideoLike,
} from '../lib/firestoreService';

export function VideosPage() {
  const {
    videos,
    properties,
    routeParam,
    navigate,
    firebaseUser,
    account,
    refreshPublicData,
  } = useApp();

  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [activeVideo, setActiveVideo] = useState<PropertyVideo | null>(null);
  const [comments, setComments] = useState<VideoComment[]>([]);
  const [commentBody, setCommentBody] = useState('');
  const [likedIds, setLikedIds] = useState<string[]>([]);

  // Agent upload modal
  const [showUpload, setShowUpload] = useState(false);
  const [upTitle, setUpTitle] = useState('');
  const [upCat, setUpCat] = useState<string>(VIDEO_CATEGORIES[0]);
  const [upDesc, setUpDesc] = useState('');
  const [upUrl, setUpUrl] = useState('');
  const [upThumb, setUpThumb] = useState('/src/assets/images/property_modern_house_1797018169439.jpg');
  const [upPropId, setUpPropId] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const canUpload =
    account && (account.role === 'agent' || account.role === 'developer' || account.role === 'super_admin');

  useEffect(() => {
    if (routeParam) {
      const found = videos.find((v) => v.id === routeParam);
      if (found) setActiveVideo(found);
    } else if (!activeVideo && videos.length > 0) {
      setActiveVideo(videos[0]);
    }
  }, [routeParam, videos, activeVideo]);

  useEffect(() => {
    if (!activeVideo) return;
    listVideoComments(activeVideo.id)
      .then(setComments)
      .catch(() => setComments([]));
  }, [activeVideo]);

  const filtered = videos.filter((v) => {
    if (category !== 'All' && v.category !== category) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      if (!`${v.title} ${v.description} ${v.uploaderName}`.toLowerCase().includes(q)) {
        return false;
      }
    }
    return true;
  });

  async function handleLike(video: PropertyVideo) {
    if (!firebaseUser) {
      navigate('/login');
      return;
    }
    const already = likedIds.includes(video.id);
    const delta: 1 | -1 = already ? -1 : 1;
    setLikedIds((prev) => (already ? prev.filter((id) => id !== video.id) : [...prev, video.id]));
    if (!video.isSampleData) {
      await toggleVideoLike(video.id, video.likesCount, delta).catch(() => {});
      await refreshPublicData();
    }
  }

  async function handleCommentSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!firebaseUser || !account || !activeVideo || !commentBody.trim()) {
      navigate('/login');
      return;
    }
    const created = await createVideoComment({
      videoId: activeVideo.id,
      userId: firebaseUser.uid,
      authorName: account.fullName,
      body: commentBody.trim(),
    });
    setComments((prev) => [created, ...prev]);
    setCommentBody('');
  }

  async function handleUploadSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!firebaseUser || !account || !canUpload) return;
    setUploading(true);
    setUploadError(null);
    try {
      const created = await createPropertyVideo({
        uploaderId: firebaseUser.uid,
        uploaderName: account.fullName,
        propertyId: upPropId || undefined,
        title: upTitle,
        category: upCat,
        description: upDesc,
        videoUrl: upUrl,
        thumbnailUrl: upThumb.trim() || '',
        isFeatured: false,
        isSampleData: false,
      });
      await refreshPublicData();
      setActiveVideo(created);
      setShowUpload(false);
      setUpTitle('');
      setUpDesc('');
      setUpUrl('');
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : 'Unable to publish video.');
    } finally {
      setUploading(false);
    }
  }

  function renderPlayer(video: PropertyVideo) {
    if (video.videoUrl.includes('youtube.com/watch') || video.videoUrl.includes('youtu.be/')) {
      const vidId = video.videoUrl.includes('v=')
        ? video.videoUrl.split('v=')[1].split('&')[0]
        : video.videoUrl.split('/').pop() || '';
      return (
        <iframe
          src={`https://www.youtube.com/embed/${vidId}`}
          title={video.title}
          allowFullScreen
          className="h-full w-full"
        />
      );
    }
    return (
      <video
        key={video.id}
        controls
        src={video.videoUrl}
        poster={video.thumbnailUrl}
        className="h-full w-full object-cover"
      />
    );
  }

  const taggedProperty = activeVideo?.propertyId
    ? properties.find((p) => p.id === activeVideo.propertyId)
    : undefined;

  return (
    <div className="min-h-screen bg-[#F5F8FF] pb-24 md:pb-12">
      <div className="bg-[#071B45] text-white py-10">
        <div className="mx-auto max-w-7xl px-4 lg:px-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-300">
              House Viewing Video Channel
            </p>
            <h1 className="mt-1 text-2xl sm:text-4xl font-extrabold">Property Walkthrough Videos</h1>
            <p className="mt-1 text-sm text-blue-100">
              Watch narrated home tours, condominium showcases, construction updates, and buyer tips.
            </p>
          </div>
          {canUpload && (
            <button
              type="button"
              onClick={() => setShowUpload(!showUpload)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E51B2A] px-4 py-2.5 text-xs font-bold text-white hover:bg-red-700 shrink-0"
            >
              <Plus className="h-4 w-4" /> Publish Property Video
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6 space-y-8">
        {showUpload && canUpload && (
          <form
            onSubmit={handleUploadSubmit}
            className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4"
          >
            <h2 className="text-base font-extrabold text-[#071B45]">Publish New Walkthrough Video</h2>
            {uploadError && <p className="text-xs text-[#E51B2A]">{uploadError}</p>}
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                required
                minLength={4}
                value={upTitle}
                onChange={(e) => setUpTitle(e.target.value)}
                placeholder="Video Title (e.g. Modern 3BR House Tour in Laguna)"
                className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
              />
              <select
                value={upCat}
                onChange={(e) => setUpCat(e.target.value)}
                className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
              >
                {VIDEO_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                required
                value={upUrl}
                onChange={(e) => setUpUrl(e.target.value)}
                placeholder="MP4 or YouTube URL (https://...)"
                className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
              />
              <select
                value={upPropId}
                onChange={(e) => setUpPropId(e.target.value)}
                className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
              >
                <option value="">Optional: Tag a Property Listing</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.city})
                  </option>
                ))}
              </select>
            </div>
            <input
              value={upThumb}
              onChange={(e) => setUpThumb(e.target.value)}
              placeholder="Thumbnail Image URL"
              className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              value={upDesc}
              onChange={(e) => setUpDesc(e.target.value)}
              placeholder="Video description and property highlights..."
              className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowUpload(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploading}
                className="rounded-lg bg-[#0646B8] px-5 py-2 text-xs font-bold text-white"
              >
                {uploading ? 'Publishing...' : 'Publish Video'}
              </button>
            </div>
          </form>
        )}

        {/* ACTIVE PLAYER + COMMENTS */}
        {activeVideo && (
          <div className="grid gap-6 lg:grid-cols-12 rounded-2xl bg-white border border-slate-200/90 overflow-hidden">
            <div className="lg:col-span-8 bg-black">
              <div className="aspect-video w-full">{renderPlayer(activeVideo)}</div>
              <div className="bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-[#0646B8]">
                      <span>{activeVideo.category}</span>
                      {activeVideo.isSampleData && (
                        <>
                          <span>·</span>
                          <span className="text-[#E51B2A]">SAMPLE DATA</span>
                        </>
                      )}
                    </div>
                    <h2 className="mt-1 text-xl font-extrabold text-[#071B45]">{activeVideo.title}</h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Hosted by {activeVideo.uploaderName} ·{' '}
                      <span className="tabular-nums">{activeVideo.viewsCount.toLocaleString()}</span> views
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleLike(activeVideo)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-xs font-bold tabular-nums ${
                      likedIds.includes(activeVideo.id)
                        ? 'border-[#E51B2A] bg-red-50 text-[#E51B2A]'
                        : 'border-slate-200 text-[#071B45] hover:bg-slate-50'
                    }`}
                  >
                    <Heart className="h-4 w-4" />{' '}
                    {activeVideo.likesCount + (likedIds.includes(activeVideo.id) ? 1 : 0)} Likes
                  </button>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">{activeVideo.description}</p>

                {taggedProperty && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl bg-[#F5F8FF] border border-blue-100 p-4">
                    <div>
                      <p className="text-[11px] font-bold uppercase text-[#0646B8]">Featured Property in Video</p>
                      <p className="text-sm font-bold text-[#071B45]">{taggedProperty.title}</p>
                      <p className="text-xs text-slate-600 tabular-nums">
                        {taggedProperty.city}, {taggedProperty.province} · ₱
                        {taggedProperty.price.toLocaleString('en-PH')}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/property', taggedProperty.slug)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0646B8] px-4 py-2 text-xs font-bold text-white hover:bg-[#1677F2] shrink-0"
                    >
                      View Listing <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* COMMENTS SIDEBAR */}
            <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col max-h-[560px]">
              <div className="p-4 border-b border-slate-100 flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#0646B8]" />
                <h3 className="text-sm font-extrabold text-[#071B45]">
                  Viewer Questions &amp; Comments ({comments.length})
                </h3>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F5F8FF]/50">
                {comments.length === 0 ? (
                  <p className="text-xs text-slate-500">No comments yet. Ask a question about this property walkthrough.</p>
                ) : (
                  comments.map((c) => (
                    <div key={c.id} className="rounded-lg bg-white border border-slate-200 p-3 space-y-1">
                      <p className="text-xs font-bold text-[#071B45]">{c.authorName}</p>
                      <p className="text-xs text-slate-700">{c.body}</p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleCommentSubmit} className="p-3 border-t border-slate-200 bg-white flex gap-2">
                <input
                  value={commentBody}
                  onChange={(e) => setCommentBody(e.target.value)}
                  placeholder={firebaseUser ? 'Write a question or comment...' : 'Sign in to comment'}
                  className="flex-1 rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#0646B8] px-3.5 py-2 text-xs font-bold text-white"
                >
                  Post
                </button>
              </form>
            </div>
          </div>
        )}

        {/* FILTER TABS & CHANNEL GRID */}
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {['All', ...VIDEO_CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-bold transition-colors ${
                    category === cat
                      ? 'bg-[#0646B8] text-white'
                      : 'bg-white border border-slate-200 text-[#071B45] hover:bg-slate-50'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search videos..."
                className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((vid) => {
              const linked = properties.find((p) => p.id === vid.propertyId);
              return (
                <article
                  key={vid.id}
                  onClick={() => setActiveVideo(vid)}
                  className={`cursor-pointer overflow-hidden rounded-xl bg-white border transition-all ${
                    activeVideo?.id === vid.id
                      ? 'border-[#0646B8] ring-2 ring-[#1677F2]/30'
                      : 'border-slate-200/90 hover:border-blue-300'
                  }`}
                >
                  <div className="relative aspect-video bg-slate-900">
                    {vid.thumbnailUrl ? (
                      <img
                        src={vid.thumbnailUrl}
                        alt={vid.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover opacity-90"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-white">
                        <Video className="h-8 w-8" />
                      </div>
                    )}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E51B2A] text-white">
                        <Play className="h-4 w-4 fill-current ml-0.5" />
                      </span>
                    </div>
                  </div>
                  <div className="p-4 space-y-1.5">
                    <p className="text-[11px] font-bold text-[#0646B8]">
                      {vid.category}
                      {vid.isSampleData ? ' · SAMPLE DATA' : ''}
                    </p>
                    <h3 className="text-sm font-bold text-[#071B45] line-clamp-2">{vid.title}</h3>
                    {linked && (
                      <p className="text-xs text-slate-500 tabular-nums">
                        {linked.city} · ₱{linked.price.toLocaleString('en-PH')}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
