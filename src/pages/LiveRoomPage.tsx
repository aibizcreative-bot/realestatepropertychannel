import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Radio,
  Users,
  Send,
  Pin,
  ExternalLink,
  Video,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { updateLiveSession } from '../lib/firestoreService';
import { PropertyInquiryForm } from '../components/PropertyInquiryForm';
import type { LiveStatus } from '../types';

interface WsChatMessage {
  id: string;
  sessionId: string;
  userId: string;
  senderName: string;
  text: string;
  createdAt: string;
}

export function LiveRoomPage() {
  const { routeParam, liveSessions, properties, navigate, firebaseUser, account, refreshPublicData } =
    useApp();

  const session = liveSessions.find((s) => s.id === routeParam);

  const wsRef = useRef<WebSocket | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [viewerCount, setViewerCount] = useState(1);
  const [liveStatus, setLiveStatus] = useState<LiveStatus>(session?.status || 'upcoming');
  const [pinnedPropertyId, setPinnedPropertyId] = useState<string | null>(
    session?.pinnedPropertyId || session?.propertyId || null
  );
  const [messages, setMessages] = useState<WsChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [showInquiry, setShowInquiry] = useState(false);

  useEffect(() => {
    if (!session) return;
    setLiveStatus(session.status);
    setPinnedPropertyId(session.pinnedPropertyId || session.propertyId || null);

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws/live`);
    wsRef.current = ws;

    ws.onopen = () => {
      setWsConnected(true);
      ws.send(JSON.stringify({ type: 'session:join', sessionId: session.id }));
    };

    ws.onmessage = (evt) => {
      try {
        const data = JSON.parse(evt.data);
        if (data.type === 'session:state') {
          setViewerCount(Number(data.viewerCount || 1));
          if (Array.isArray(data.messages)) setMessages(data.messages);
          if (data.pinnedPropertyId) setPinnedPropertyId(data.pinnedPropertyId);
        } else if (data.type === 'session:viewers') {
          setViewerCount(Number(data.viewerCount || 1));
        } else if (data.type === 'chat:message' && data.message) {
          setMessages((prev) => [...prev, data.message]);
        } else if (data.type === 'session:pinned') {
          setPinnedPropertyId(data.pinnedPropertyId ?? null);
        } else if (data.type === 'session:status_changed' && data.status) {
          setLiveStatus(data.status as LiveStatus);
        }
      } catch {
        // ignore
      }
    };

    ws.onclose = () => {
      setWsConnected(false);
    };

    return () => {
      ws.close();
    };
  }, [session?.id]);

  if (!session) {
    return (
      <div className="min-h-[60vh] bg-[#F5F8FF] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-[#071B45]">Live Session Not Found</h1>
        <button
          type="button"
          onClick={() => navigate('/live-tripping')}
          className="rounded-lg bg-[#0646B8] px-5 py-2.5 text-sm font-bold text-white"
        >
          View Live Sessions
        </button>
      </div>
    );
  }

  const isHost =
    (firebaseUser && session.hostId === firebaseUser.uid) || account?.role === 'super_admin';
  const pinnedProperty = properties.find((p) => p.id === pinnedPropertyId);

  function sendChat(e: React.FormEvent) {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN || !session) return;
    wsRef.current.send(
      JSON.stringify({
        type: 'chat:send',
        sessionId: session.id,
        userId: firebaseUser?.uid || 'guest',
        senderName: account?.fullName || firebaseUser?.displayName || 'Guest Buyer',
        text,
      })
    );
    setChatInput('');
  }

  async function handleStatusChange(nextStatus: LiveStatus) {
    if (!session || !isHost) return;
    setLiveStatus(nextStatus);
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({ type: 'session:status', sessionId: session.id, status: nextStatus })
      );
    }
    if (!session.isSampleData) {
      await updateLiveSession(session.id, { status: nextStatus }).catch(() => {});
      await refreshPublicData();
    }
  }

  async function handlePinProperty(propId: string) {
    if (!session || !isHost) return;
    const val = propId || null;
    setPinnedPropertyId(val);
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({ type: 'session:pin', sessionId: session.id, propertyId: val })
      );
    }
    if (!session.isSampleData) {
      await updateLiveSession(session.id, { pinnedPropertyId: propId || undefined }).catch(() => {});
    }
  }

  function renderStreamStage() {
    if (!session) return null;
    if (session.streamProvider === 'youtube_live') {
      const url = session.streamUrlOrRoom;
      const vidId = url.includes('v=')
        ? url.split('v=')[1].split('&')[0]
        : url.split('/').pop() || '';
      return (
        <iframe
          src={`https://www.youtube.com/embed/${vidId}?autoplay=0`}
          title={session.title}
          allowFullScreen
          className="h-full w-full"
        />
      );
    }

    if (session.streamProvider === 'zoom') {
      return (
        <div className="flex h-full flex-col items-center justify-center bg-[#071B45] p-8 text-center text-white space-y-4">
          <Video className="h-12 w-12 text-[#1677F2]" />
          <h3 className="text-xl font-extrabold">Zoom Live Walkthrough Room</h3>
          <p className="text-xs text-blue-100 max-w-md">
            This session is hosted via Zoom. Click below to open the meeting while keeping real-time Q&amp;A chat and pinned listings active here.
          </p>
          <a
            href={session.streamUrlOrRoom}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-[#1677F2] px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-500"
          >
            Open Zoom Meeting <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      );
    }

    return (
      <div className="relative flex h-full flex-col items-center justify-center bg-gradient-to-br from-[#071B45] via-[#0646B8]/90 to-[#071B45] p-8 text-center text-white space-y-3">
        {pinnedProperty?.coverImageUrl && (
          <img
            src={pinnedProperty.coverImageUrl}
            alt={pinnedProperty.title}
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover opacity-20"
          />
        )}
        <div className="relative z-10 max-w-lg space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold">
            <Radio className={`h-3.5 w-3.5 ${liveStatus === 'live' ? 'text-[#E51B2A] animate-pulse' : 'text-blue-200'}`} />
            {liveStatus === 'live'
              ? 'Broadcast Session Active'
              : `Room Ready · Status: ${liveStatus.toUpperCase()}`}
          </div>
          <h3 className="text-xl sm:text-2xl font-extrabold">{session.title}</h3>
          <p className="text-xs sm:text-sm text-blue-100">
            Room channel <span className="font-mono">{session.streamUrlOrRoom}</span> is connected for real-time WebSocket viewer presence, live Q&amp;A chat, and instant pinned property inquiries.
          </p>
          {session.recordingUrl && (
            <a
              href={session.recordingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1677F2] px-4 py-2 text-xs font-bold text-white"
            >
              Watch Recorded Walkthrough <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F8FF] pb-24 md:pb-12">
      <div className="mx-auto max-w-7xl px-4 py-6 lg:px-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() =>
              navigate(session.sessionMode === 'live_tripping' ? '/live-tripping' : '/live-selling')
            }
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0646B8] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to{' '}
            {session.sessionMode === 'live_tripping' ? 'Live Tripping' : 'Live Selling'}
          </button>

          <div className="flex items-center gap-3 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-[#071B45] tabular-nums">
              <Users className="h-3.5 w-3.5 text-[#0646B8]" /> {viewerCount} Connected
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 ${
                liveStatus === 'live'
                  ? 'bg-[#E51B2A] text-white'
                  : 'bg-white border border-slate-200 text-[#071B45]'
              }`}
            >
              {liveStatus === 'live' && <span className="h-2 w-2 rounded-full bg-white animate-pulse" />}
              {liveStatus.toUpperCase()}
            </span>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* STAGE + PINNED PROPERTY + HOST CONTROLS */}
          <div className="lg:col-span-8 space-y-5">
            <div className="aspect-video w-full overflow-hidden rounded-2xl bg-[#071B45] border border-slate-200 shadow-lg">
              {renderStreamStage()}
            </div>

            {isHost && (
              <div className="rounded-xl bg-white border border-blue-200 p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-[#071B45]">Host Controls:</span>
                  {(['upcoming', 'live', 'completed'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusChange(st)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-bold uppercase ${
                        liveStatus === st
                          ? 'bg-[#E51B2A] text-white'
                          : 'bg-[#F5F8FF] text-[#071B45] border border-slate-200'
                      }`}
                    >
                      Set {st}
                    </button>
                  ))}
                </div>

                <select
                  value={pinnedPropertyId || ''}
                  onChange={(e) => handlePinProperty(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-1.5 text-xs font-semibold"
                >
                  <option value="">Pin a Property Listing...</option>
                  {properties.map((p) => (
                    <option key={p.id} value={p.id}>
                      Pin: {p.title}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {pinnedProperty && (
              <div className="rounded-2xl bg-white border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img
                    src={pinnedProperty.coverImageUrl}
                    alt={pinnedProperty.title}
                    referrerPolicy="no-referrer"
                    className="h-16 w-24 rounded-lg object-cover shrink-0 bg-slate-100"
                  />
                  <div>
                    <p className="inline-flex items-center gap-1 text-[11px] font-bold uppercase text-[#E51B2A]">
                      <Pin className="h-3 w-3" /> Pinned Property
                    </p>
                    <h2 className="text-base font-extrabold text-[#071B45]">{pinnedProperty.title}</h2>
                    <p className="text-xs text-slate-600 tabular-nums">
                      {pinnedProperty.city}, {pinnedProperty.province} · ₱
                      {pinnedProperty.price.toLocaleString('en-PH')}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setShowInquiry(!showInquiry)}
                    className="rounded-lg bg-[#E51B2A] px-4 py-2 text-xs font-bold text-white hover:bg-red-700"
                  >
                    Inquire Now
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/property', pinnedProperty.slug)}
                    className="rounded-lg border border-[#0646B8] px-4 py-2 text-xs font-bold text-[#0646B8] hover:bg-[#F5F8FF]"
                  >
                    Full Specs
                  </button>
                </div>
              </div>
            )}

            {showInquiry && (
              <div className="rounded-2xl bg-white border border-slate-200 p-6">
                <h3 className="text-base font-extrabold text-[#071B45] mb-3">
                  Request Viewing Details During Live Event
                </h3>
                <PropertyInquiryForm
                  propertyId={pinnedProperty?.id}
                  propertyTitle={pinnedProperty?.title || session.title}
                  assignedAgentId={session.hostId}
                />
              </div>
            )}
          </div>

          {/* REAL-TIME WEBSOCKET CHAT SIDEBAR */}
          <aside className="lg:col-span-4 rounded-2xl bg-white border border-slate-200 overflow-hidden flex flex-col h-[520px]">
            <div className="bg-[#071B45] px-4 py-3 text-white flex items-center justify-between">
              <div>
                <p className="text-sm font-bold">Live Q&amp;A Chat</p>
                <p className="text-[11px] text-blue-200">
                  {wsConnected ? 'WebSocket connected' : 'Connecting to room...'}
                </p>
              </div>
              <span className="font-mono text-xs font-bold text-blue-200 tabular-nums">
                {viewerCount} online
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5 bg-[#F5F8FF]">
              {messages.length === 0 ? (
                <p className="text-xs text-slate-500 text-center mt-8">
                  No messages yet. Say hello or ask the host about unit availability, downpayment, or site viewing!
                </p>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="rounded-lg bg-white border border-slate-200/80 p-2.5 text-xs">
                    <span className="font-bold text-[#0646B8]">{m.senderName}: </span>
                    <span className="text-[#071B45]">{m.text}</span>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={sendChat} className="p-3 border-t border-slate-200 bg-white flex gap-2">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask a live question..."
                className="flex-1 rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs focus:border-[#0646B8] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!wsConnected}
                aria-label="Send live chat message"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0646B8] text-white disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </aside>
        </div>
      </div>
    </div>
  );
}
