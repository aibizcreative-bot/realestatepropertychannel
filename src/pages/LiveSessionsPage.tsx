import { useState } from 'react';
import { Calendar, Radio, ShoppingBag, Plus, Users, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { createLiveSession } from '../lib/firestoreService';

export function LiveSessionsPage({ mode }: { mode: 'live_tripping' | 'live_selling' }) {
  const { liveSessions, properties, navigate, firebaseUser, account, refreshPublicData } = useApp();

  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'upcoming' | 'completed'>('all');
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [propertyId, setPropertyId] = useState('');
  const [provider, setProvider] = useState<'youtube_live' | 'zoom' | 'webrtc'>('webrtc');
  const [streamUrlOrRoom, setStreamUrlOrRoom] = useState('');
  const [scheduledAt, setScheduledAt] = useState('2026-12-20T14:00');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canHost =
    account && (account.role === 'agent' || account.role === 'developer' || account.role === 'super_admin');

  const sessions = liveSessions.filter((s) => {
    if (s.sessionMode !== mode) return false;
    if (statusFilter !== 'all' && s.status !== statusFilter) return false;
    return true;
  });

  async function handleSchedule(e: React.FormEvent) {
    e.preventDefault();
    if (!firebaseUser || !account || !canHost) return;
    setSubmitting(true);
    setError(null);
    try {
      const roomSlug =
        streamUrlOrRoom.trim() ||
        `${mode}-${Date.now().toString(36)}`;
      const created = await createLiveSession({
        hostId: firebaseUser.uid,
        hostName: account.fullName,
        propertyId: propertyId || undefined,
        pinnedPropertyId: propertyId || undefined,
        title: title.trim(),
        description: description.trim(),
        sessionMode: mode,
        streamProvider: provider,
        streamUrlOrRoom: roomSlug,
        scheduledAt: new Date(scheduledAt).toISOString(),
        status: 'upcoming',
        isSampleData: false,
      });
      await refreshPublicData();
      setShowForm(false);
      setTitle('');
      setDescription('');
      setStreamUrlOrRoom('');
      navigate('/live', created.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to schedule live session.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F8FF] pb-24 md:pb-12">
      <div className="bg-[#071B45] text-white py-10">
        <div className="mx-auto max-w-7xl px-4 lg:px-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-300">
              {mode === 'live_tripping' ? (
                <>
                  <Radio className="h-3.5 w-3.5 text-[#E51B2A]" /> Live Virtual Tripping
                </>
              ) : (
                <>
                  <ShoppingBag className="h-3.5 w-3.5 text-[#E51B2A]" /> Live Selling Showcase
                </>
              )}
            </p>
            <h1 className="mt-1 text-2xl sm:text-4xl font-extrabold">
              {mode === 'live_tripping'
                ? 'Guided Live Virtual Property Tripping'
                : 'Interactive Live Selling Broadcasts'}
            </h1>
            <p className="mt-1 text-sm text-blue-100 max-w-2xl">
              {mode === 'live_tripping'
                ? 'Join real-time guided neighborhood and model-unit walkthroughs with WebSocket Q&A chat and instant viewing requests.'
                : 'Explore live inventory showcases with pinned property cards, real-time viewer presence, and instant inquiry capture.'}
            </p>
          </div>

          {canHost && (
            <button
              type="button"
              onClick={() => setShowForm(!showForm)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E51B2A] px-4 py-2.5 text-xs font-bold text-white hover:bg-red-700 shrink-0"
            >
              <Plus className="h-4 w-4" /> Schedule Live Session
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6 space-y-6">
        {showForm && canHost && (
          <form
            onSubmit={handleSchedule}
            className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4"
          >
            <h2 className="text-base font-extrabold text-[#071B45]">
              Schedule New {mode === 'live_tripping' ? 'Live Tripping' : 'Live Selling'} Session
            </h2>
            {error && <p className="text-xs text-[#E51B2A]">{error}</p>}
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                required
                minLength={4}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Session Title (e.g. Sunday Laguna Model Unit Walkthrough)"
                className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
              />
              <select
                value={propertyId}
                onChange={(e) => setPropertyId(e.target.value)}
                className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
              >
                <option value="">Featured / Pinned Property (Optional)</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.city})
                  </option>
                ))}
              </select>
              <select
                value={provider}
                onChange={(e) => setProvider(e.target.value as 'youtube_live' | 'zoom' | 'webrtc')}
                className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
              >
                <option value="webrtc">Platform Live Room (WebSocket + Broadcast Ready)</option>
                <option value="youtube_live">YouTube Live Embed URL</option>
                <option value="zoom">Zoom Webinar / Meeting Join URL</option>
              </select>
              <input
                type="datetime-local"
                required
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
              />
            </div>
            <input
              value={streamUrlOrRoom}
              onChange={(e) => setStreamUrlOrRoom(e.target.value)}
              placeholder={
                provider === 'youtube_live'
                  ? 'YouTube Live Watch/Embed URL (https://youtube.com/watch?v=...)'
                  : provider === 'zoom'
                  ? 'Zoom Meeting Join Link (https://zoom.us/j/...)'
                  : 'Room identifier (leave blank to auto-generate)'
              }
              className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Agenda, covered subdivision areas, and Q&A highlights..."
              className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-[#0646B8] px-5 py-2 text-xs font-bold text-white"
              >
                {submitting ? 'Scheduling...' : 'Create Live Event'}
              </button>
            </div>
          </form>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(['all', 'live', 'upcoming', 'completed'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-4 py-2 text-xs font-bold capitalize ${
                  statusFilter === st
                    ? 'bg-[#0646B8] text-white'
                    : 'bg-white border border-slate-200 text-[#071B45]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate(mode === 'live_tripping' ? '/live-selling' : '/live-tripping')}
            className="text-xs font-bold text-[#0646B8] hover:underline"
          >
            Switch to {mode === 'live_tripping' ? 'Live Selling' : 'Live Virtual Tripping'} →
          </button>
        </div>

        {sessions.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-2">
            <p className="text-base font-bold text-[#071B45]">No sessions match this status filter.</p>
            <p className="text-xs text-slate-500">Try viewing All sessions or check back for newly scheduled events.</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {sessions.map((s) => {
              const linked = properties.find((p) => p.id === (s.pinnedPropertyId || s.propertyId));
              return (
                <article
                  key={s.id}
                  className="flex flex-col justify-between rounded-xl bg-white border border-slate-200/90 overflow-hidden"
                >
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span
                        className={
                          s.status === 'live'
                            ? 'inline-flex items-center gap-1.5 text-[#E51B2A]'
                            : 'text-[#0646B8]'
                        }
                      >
                        {s.status === 'live' && (
                          <span className="h-2 w-2 rounded-full bg-[#E51B2A] animate-pulse" />
                        )}
                        {s.status.toUpperCase()}
                      </span>
                      {s.isSampleData && <span className="text-[#E51B2A]">SAMPLE DATA</span>}
                    </div>

                    <h2 className="text-lg font-extrabold text-[#071B45] leading-snug">{s.title}</h2>
                    <p className="text-xs text-slate-600 line-clamp-3">{s.description}</p>

                    <div className="space-y-1 text-xs text-slate-500 pt-1">
                      <p className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#0646B8]" />
                        {new Date(s.scheduledAt).toLocaleString('en-PH', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5 text-[#0646B8]" />
                        Host: {s.hostName} · Provider: {s.streamProvider.replace('_', ' ')}
                      </p>
                    </div>

                    {linked && (
                      <div className="rounded-lg bg-[#F5F8FF] border border-blue-100 p-3 text-xs">
                        <p className="font-bold text-[#071B45] truncate">{linked.title}</p>
                        <p className="text-slate-600 tabular-nums">
                          {linked.city} · ₱{linked.price.toLocaleString('en-PH')}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="border-t border-slate-100 px-5 py-3.5 bg-slate-50/70 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-slate-500">
                      Real-time WebSocket Room
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('/live', s.id)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0646B8] px-4 py-2 text-xs font-bold text-white hover:bg-[#1677F2]"
                    >
                      Join Room <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
