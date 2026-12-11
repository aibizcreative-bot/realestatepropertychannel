import { useEffect, useRef, useState } from 'react';
import {
  Box,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  Plus,
  Compass,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { VirtualTour } from '../types';
import { createVirtualTour } from '../lib/firestoreService';

export function Tours3DPage() {
  const { tours, properties, routeParam, navigate, firebaseUser, account, refreshPublicData } =
    useApp();

  const [activeTour, setActiveTour] = useState<VirtualTour | null>(null);
  const [activeRoomId, setActiveRoomId] = useState<string>('');
  const [panX, setPanX] = useState(50);
  const [panY, setPanY] = useState(50);
  const [zoom, setZoom] = useState(1.15);
  const [dragging, setDragging] = useState(false);
  const dragStart = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const viewerRef = useRef<HTMLDivElement | null>(null);

  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPropId, setNewPropId] = useState('');
  const [newType, setNewType] = useState<'panorama_360' | 'embed_3d'>('panorama_360');
  const [newEmbedUrl, setNewEmbedUrl] = useState('');
  const [newRoomImg, setNewRoomImg] = useState('/src/assets/images/tour_360_living_room_1797018171311.jpg');
  const [newRoomName, setNewRoomName] = useState('Main Living Area');
  const [saving, setSaving] = useState(false);

  const canCreate =
    account && (account.role === 'agent' || account.role === 'developer' || account.role === 'super_admin');

  useEffect(() => {
    if (routeParam) {
      const found = tours.find((t) => t.id === routeParam);
      if (found) {
        setActiveTour(found);
        setActiveRoomId(found.rooms[0]?.id || '');
        return;
      }
    }
    if (!activeTour && tours.length > 0) {
      setActiveTour(tours[0]);
      setActiveRoomId(tours[0].rooms[0]?.id || '');
    }
  }, [routeParam, tours, activeTour]);

  const activeRoom =
    activeTour?.rooms.find((r) => r.id === activeRoomId) || activeTour?.rooms[0];

  const linkedProperty = activeTour
    ? properties.find((p) => p.id === activeTour.propertyId)
    : undefined;

  function onPointerDown(e: React.PointerEvent) {
    setDragging(true);
    dragStart.current = { x: e.clientX, y: e.clientY, px: panX, py: panY };
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!dragging || !dragStart.current) return;
    const dx = (e.clientX - dragStart.current.x) * 0.18;
    const dy = (e.clientY - dragStart.current.y) * 0.18;
    setPanX(Math.max(0, Math.min(100, dragStart.current.px - dx)));
    setPanY(Math.max(0, Math.min(100, dragStart.current.py - dy)));
  }

  function onPointerUp() {
    setDragging(false);
    dragStart.current = null;
  }

  function enterFullscreen() {
    if (viewerRef.current?.requestFullscreen) {
      viewerRef.current.requestFullscreen().catch(() => {});
    }
  }

  async function handleCreateTour(e: React.FormEvent) {
    e.preventDefault();
    if (!firebaseUser || !canCreate || !newPropId) return;
    setSaving(true);
    try {
      const created = await createVirtualTour({
        propertyId: newPropId,
        createdBy: firebaseUser.uid,
        title: newTitle,
        tourType: newType,
        embedUrl: newType === 'embed_3d' ? newEmbedUrl : undefined,
        rooms:
          newType === 'panorama_360'
            ? [
                {
                  id: 'room-1',
                  name: newRoomName,
                  floor: 'Ground Floor',
                  imageUrl: newRoomImg,
                  hotspots: [],
                },
              ]
            : [],
        isSampleData: false,
      });
      await refreshPublicData();
      setActiveTour(created);
      setActiveRoomId(created.rooms[0]?.id || '');
      setShowAdd(false);
      setNewTitle('');
      setNewEmbedUrl('');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F8FF] pb-24 md:pb-12">
      <div className="bg-[#071B45] text-white py-10">
        <div className="mx-auto max-w-7xl px-4 lg:px-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-300">
              Interactive 360° &amp; 3D Spatial Viewer
            </p>
            <h1 className="mt-1 text-2xl sm:text-4xl font-extrabold">3D Virtual House Tours</h1>
            <p className="mt-1 text-sm text-blue-100">
              Drag to pan around rooms, zoom in to inspect finishes, switch floors, and jump across room hotspots.
            </p>
          </div>
          {canCreate && (
            <button
              type="button"
              onClick={() => setShowAdd(!showAdd)}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1677F2] px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-500 shrink-0"
            >
              <Plus className="h-4 w-4" /> Attach 3D Tour
            </button>
          )}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6 space-y-8">
        {showAdd && canCreate && (
          <form
            onSubmit={handleCreateTour}
            className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4"
          >
            <h2 className="text-base font-extrabold text-[#071B45]">Attach 3D or 360° Virtual Tour</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                required
                minLength={4}
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Tour Title"
                className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
              />
              <select
                required
                value={newPropId}
                onChange={(e) => setNewPropId(e.target.value)}
                className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
              >
                <option value="">Select Property Listing</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.city})
                  </option>
                ))}
              </select>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as 'panorama_360' | 'embed_3d')}
                className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
              >
                <option value="panorama_360">Interactive 360° Panorama Room</option>
                <option value="embed_3d">Embedded Matterport / Kuula URL</option>
              </select>
              {newType === 'embed_3d' ? (
                <input
                  required
                  value={newEmbedUrl}
                  onChange={(e) => setNewEmbedUrl(e.target.value)}
                  placeholder="https://my.matterport.com/show/?m=..."
                  className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
                />
              ) : (
                <input
                  required
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  placeholder="Room Name (e.g. Open Living Area)"
                  className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
                />
              )}
            </div>
            {newType === 'panorama_360' && (
              <input
                required
                value={newRoomImg}
                onChange={(e) => setNewRoomImg(e.target.value)}
                placeholder="Panorama Image URL"
                className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
              />
            )}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-[#0646B8] px-5 py-2 text-xs font-bold text-white"
              >
                {saving ? 'Saving...' : 'Save Tour'}
              </button>
            </div>
          </form>
        )}

        {activeTour && (
          <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
            <div className="bg-[#071B45] px-5 py-4 text-white flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs text-blue-300 font-bold">
                  {activeTour.tourType === 'embed_3d' ? 'Embedded 3D Model' : 'Interactive 360° Walkthrough'}
                  {activeTour.isSampleData ? ' · SAMPLE DATA' : ''}
                </p>
                <h2 className="text-lg font-extrabold">{activeTour.title}</h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {linkedProperty && (
                  <button
                    type="button"
                    onClick={() => navigate('/property', linkedProperty.slug)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#E51B2A] px-3.5 py-2 text-xs font-bold text-white hover:bg-red-700"
                  >
                    Property Specs <ExternalLink className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {activeTour.tourType === 'embed_3d' && activeTour.embedUrl ? (
              <div className="aspect-video w-full bg-slate-900">
                <iframe
                  src={activeTour.embedUrl}
                  title={activeTour.title}
                  allowFullScreen
                  className="h-full w-full"
                />
              </div>
            ) : activeRoom ? (
              <div className="relative">
                <div
                  ref={viewerRef}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerLeave={onPointerUp}
                  className="relative h-[420px] sm:h-[520px] w-full overflow-hidden bg-slate-900 cursor-grab active:cursor-grabbing select-none touch-none"
                >
                  <img
                    src={activeRoom.imageUrl}
                    alt={activeRoom.name}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    style={{
                      transform: `scale(${zoom}) translate(${(50 - panX) * 0.35}%, ${(50 - panY) * 0.2}%)`,
                    }}
                    className="h-full w-full object-cover transition-transform duration-75"
                  />

                  {/* SPATIAL HOTSPOTS */}
                  {activeRoom.hotspots.map((hs, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveRoomId(hs.targetRoomId);
                        setPanX(50);
                        setPanY(50);
                      }}
                      style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 inline-flex items-center gap-1.5 rounded-full bg-[#0646B8]/95 border-2 border-white px-3 py-1.5 text-xs font-bold text-white shadow-lg hover:bg-[#E51B2A] transition-colors"
                    >
                      <Compass className="h-3.5 w-3.5" />
                      {hs.label}
                    </button>
                  ))}

                  {/* CONTROLS BAR */}
                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="rounded-lg bg-[#071B45]/85 backdrop-blur px-3.5 py-2 text-xs text-white">
                      <span className="font-bold">{activeRoom.floor}</span> · {activeRoom.name} · Drag to pan
                    </div>

                    <div className="flex items-center gap-1.5 rounded-lg bg-[#071B45]/85 backdrop-blur p-1.5 text-white">
                      <button
                        type="button"
                        onClick={() => setZoom((z) => Math.min(2.2, z + 0.2))}
                        aria-label="Zoom In"
                        className="rounded p-1.5 hover:bg-white/15"
                      >
                        <ZoomIn className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setZoom((z) => Math.max(1, z - 0.2))}
                        aria-label="Zoom Out"
                        className="rounded p-1.5 hover:bg-white/15"
                      >
                        <ZoomOut className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setZoom(1.15);
                          setPanX(50);
                          setPanY(50);
                        }}
                        aria-label="Reset View"
                        className="rounded p-1.5 hover:bg-white/15"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={enterFullscreen}
                        aria-label="Fullscreen"
                        className="rounded p-1.5 hover:bg-white/15"
                      >
                        <Maximize2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* ROOM & FLOOR SWITCHER */}
                <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 bg-white p-4">
                  <span className="text-xs font-bold text-slate-500 mr-2">Switch Room / Floor:</span>
                  {activeTour.rooms.map((room) => (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => {
                        setActiveRoomId(room.id);
                        setPanX(50);
                        setPanY(50);
                      }}
                      className={`rounded-lg px-3.5 py-2 text-xs font-bold ${
                        activeRoom.id === room.id
                          ? 'bg-[#0646B8] text-white'
                          : 'bg-[#F5F8FF] text-[#071B45] border border-slate-200 hover:bg-blue-50'
                      }`}
                    >
                      {room.floor}: {room.name}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="p-10 text-center text-sm text-slate-600">
                No panoramic scenes attached to this tour yet.
              </div>
            )}
          </div>
        )}

        {/* AVAILABLE TOURS GALLERY */}
        <div>
          <h2 className="text-xl font-extrabold text-[#071B45] mb-4">Available 3D &amp; 360° Property Tours</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {tours.map((t) => {
              const prop = properties.find((p) => p.id === t.propertyId);
              const cover = t.rooms[0]?.imageUrl || prop?.coverImageUrl;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setActiveTour(t);
                    setActiveRoomId(t.rooms[0]?.id || '');
                  }}
                  className={`text-left overflow-hidden rounded-xl bg-white border transition-all ${
                    activeTour?.id === t.id
                      ? 'border-[#0646B8] ring-2 ring-[#1677F2]/30'
                      : 'border-slate-200/90 hover:border-blue-300'
                  }`}
                >
                  <div className="relative aspect-video bg-slate-100">
                    {cover ? (
                      <img src={cover} alt={t.title} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-[#0646B8]">
                        <Box className="h-8 w-8" />
                      </div>
                    )}
                    <span className="absolute top-3 left-3 rounded-lg bg-[#071B45]/90 px-2.5 py-1 text-[11px] font-bold text-white">
                      {t.rooms.length > 0 ? `${t.rooms.length} 360° Scenes` : '3D Embed'}
                    </span>
                  </div>
                  <div className="p-4 space-y-1">
                    <h3 className="text-sm font-bold text-[#071B45] line-clamp-1">{t.title}</h3>
                    {prop && (
                      <p className="text-xs text-slate-500 tabular-nums">
                        {prop.city}, {prop.province} · ₱{prop.price.toLocaleString('en-PH')}
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
