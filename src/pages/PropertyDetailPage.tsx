import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BedDouble,
  Bath,
  Car,
  Maximize2,
  MapPin,
  Heart,
  Share2,
  Box,
  PlayCircle,
  ExternalLink,
  Check,
  MessageSquare,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PropertyInquiryForm } from '../components/PropertyInquiryForm';
import { sendDirectMessage } from '../lib/firestoreService';

export function PropertyDetailPage() {
  const {
    routeParam,
    properties,
    tours,
    videos,
    navigate,
    favoriteIds,
    toggleFavorite,
    recordPropertyView,
    firebaseUser,
    account,
  } = useApp();

  const property = properties.find((p) => p.slug === routeParam || p.id === routeParam);

  const [copied, setCopied] = useState(false);
  const [dmBody, setDmBody] = useState('');
  const [dmSent, setDmSent] = useState(false);
  const [dmError, setDmError] = useState<string | null>(null);

  useEffect(() => {
    if (property) {
      recordPropertyView(property.id);
    }
  }, [property, recordPropertyView]);

  if (!property) {
    return (
      <div className="min-h-[60vh] bg-[#F5F8FF] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-[#071B45]">Property Not Found</h1>
        <p className="text-sm text-slate-600 max-w-md">
          This listing may have been removed or unpublished. Explore available properties in our marketplace.
        </p>
        <button
          type="button"
          onClick={() => navigate('/properties')}
          className="rounded-lg bg-[#0646B8] px-5 py-2.5 text-sm font-bold text-white"
        >
          Back to Listings
        </button>
      </div>
    );
  }

  const isSaved = favoriteIds.includes(property.id);
  const linkedTour = tours.find((t) => t.propertyId === property.id);
  const linkedVideo = videos.find((v) => v.propertyId === property.id);
  const effectiveVideoUrl = property.videoUrl || linkedVideo?.videoUrl;

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore
    }
  }

  async function handleQuickMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!firebaseUser || !account) {
      navigate('/login');
      return;
    }
    if (!property || property.ownerId.startsWith('sample-') || property.ownerId === firebaseUser.uid) {
      return;
    }
    setDmError(null);
    try {
      await sendDirectMessage({
        senderId: firebaseUser.uid,
        recipientId: property.ownerId,
        senderName: account.fullName,
        propertyId: property.id,
        body: dmBody.trim(),
      });
      setDmBody('');
      setDmSent(true);
    } catch (err: unknown) {
      setDmError(err instanceof Error ? err.message : 'Unable to send message.');
    }
  }

  function renderVideoEmbed(url: string) {
    if (url.includes('youtube.com/watch') || url.includes('youtu.be/')) {
      const vidId = url.includes('v=')
        ? url.split('v=')[1].split('&')[0]
        : url.split('/').pop() || '';
      return (
        <iframe
          src={`https://www.youtube.com/embed/${vidId}`}
          title={property?.title}
          allowFullScreen
          className="h-full w-full"
        />
      );
    }
    return <video controls src={url} poster={property?.coverImageUrl} className="h-full w-full object-cover" />;
  }

  return (
    <div className="min-h-screen bg-[#F5F8FF] pb-24 md:pb-12">
      <div className="mx-auto max-w-7xl px-4 py-6 lg:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <button
            type="button"
            onClick={() => navigate('/properties')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0646B8] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Properties
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 px-3.5 py-2 text-xs font-bold text-[#071B45] hover:bg-slate-50"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Share2 className="h-3.5 w-3.5" />}
              {copied ? 'Link Copied' : 'Share'}
            </button>
            <button
              type="button"
              onClick={() => toggleFavorite(property.id)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 px-3.5 py-2 text-xs font-bold text-[#071B45] hover:bg-slate-50"
            >
              <Heart className={`h-3.5 w-3.5 ${isSaved ? 'fill-[#E51B2A] text-[#E51B2A]' : ''}`} />
              {isSaved ? 'Saved' : 'Save Property'}
            </button>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* LEFT MAIN COLUMN */}
          <div className="lg:col-span-8 space-y-6">
            <div className="overflow-hidden rounded-2xl bg-white border border-slate-200/90">
              <div className="aspect-[16/10] w-full bg-slate-100">
                <img
                  src={property.coverImageUrl}
                  alt={property.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="p-6 sm:p-8 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                      <span className="text-[#0646B8]">
                        {property.listingType === 'for_sale' ? 'FOR SALE' : 'FOR RENT'}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-slate-600">{property.category}</span>
                      {property.isSampleData && (
                        <>
                          <span className="text-slate-400">·</span>
                          <span className="text-[#E51B2A]">SAMPLE DATA</span>
                        </>
                      )}
                    </div>
                    <h1 className="mt-1.5 text-2xl sm:text-3xl font-extrabold text-[#071B45]">
                      {property.title}
                    </h1>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-600">
                      <MapPin className="h-4 w-4 text-[#0646B8] shrink-0" />
                      {property.address}, {property.city}, {property.province}
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="text-xs font-semibold text-slate-500">
                      {property.listingType === 'for_sale' ? 'Selling Price' : 'Monthly Rental'}
                    </p>
                    <p className="font-mono text-2xl sm:text-3xl font-extrabold text-[#071B45] tabular-nums">
                      ₱{property.price.toLocaleString('en-PH')}
                    </p>
                  </div>
                </div>

                {/* SPECS BAR */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 rounded-xl bg-[#F5F8FF] p-4 border border-blue-100 tabular-nums">
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500">Bedrooms</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-[#071B45]">
                      <BedDouble className="h-4 w-4 text-[#0646B8]" /> {property.bedrooms}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500">Bathrooms</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-[#071B45]">
                      <Bath className="h-4 w-4 text-[#0646B8]" /> {property.bathrooms}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500">Parking</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-[#071B45]">
                      <Car className="h-4 w-4 text-[#0646B8]" /> {property.parkingSpaces}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500">Floor Area</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-[#071B45]">
                      <Maximize2 className="h-3.5 w-3.5 text-[#0646B8]" /> {property.floorAreaSqm} sqm
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-slate-500">Lot Area</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-sm font-bold text-[#071B45]">
                      <Maximize2 className="h-3.5 w-3.5 text-[#0646B8]" /> {property.lotAreaSqm} sqm
                    </p>
                  </div>
                </div>

                <div>
                  <h2 className="text-base font-bold text-[#071B45] mb-2">Property Overview</h2>
                  <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                    {property.description}
                  </p>
                </div>

                {property.amenities.length > 0 && (
                  <div>
                    <h2 className="text-base font-bold text-[#071B45] mb-2">Features &amp; Amenities</h2>
                    <div className="flex flex-wrap gap-2">
                      {property.amenities.map((a) => (
                        <span
                          key={a}
                          className="rounded-lg bg-[#F5F8FF] border border-blue-100 px-3 py-1.5 text-xs font-semibold text-[#071B45]"
                        >
                          {a}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {property.lat !== undefined && property.lng !== undefined && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4">
                    <div>
                      <p className="text-xs font-bold text-[#071B45]">Map Location Coordinates</p>
                      <p className="font-mono text-xs text-slate-500 tabular-nums">
                        {property.lat.toFixed(4)}, {property.lng.toFixed(4)}
                      </p>
                    </div>
                    <a
                      href={`https://www.google.com/maps?q=${property.lat},${property.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#0646B8] px-4 py-2 text-xs font-bold text-white hover:bg-[#1677F2]"
                    >
                      Open in Google Maps <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* HOUSE VIEWING VIDEO SECTION */}
            <div className="rounded-2xl bg-white border border-slate-200/90 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#071B45]">
                  <PlayCircle className="h-5 w-5 text-[#E51B2A]" /> House Viewing Video
                </h2>
                {linkedVideo && (
                  <button
                    type="button"
                    onClick={() => navigate('/videos', linkedVideo.id)}
                    className="text-xs font-bold text-[#0646B8] hover:underline"
                  >
                    Open in Video Channel
                  </button>
                )}
              </div>

              {effectiveVideoUrl ? (
                <div className="aspect-video overflow-hidden rounded-xl bg-black">
                  {renderVideoEmbed(effectiveVideoUrl)}
                </div>
              ) : (
                <div className="rounded-xl bg-[#F5F8FF] border border-dashed border-slate-300 p-8 text-center text-xs text-slate-600">
                  No walkthrough video has been uploaded for this property yet. Request a Live Virtual Tripping via the inquiry form.
                </div>
              )}
            </div>

            {/* 3D TOUR SECTION */}
            <div className="rounded-2xl bg-white border border-slate-200/90 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#071B45]">
                  <Box className="h-5 w-5 text-[#0646B8]" /> Interactive 3D / 360° House Tour
                </h2>
                {(linkedTour || property.tour3dUrl) && (
                  <button
                    type="button"
                    onClick={() => navigate('/3d-tours', linkedTour?.id)}
                    className="rounded-lg bg-[#0646B8] px-4 py-2 text-xs font-bold text-white hover:bg-[#1677F2]"
                  >
                    Launch Full 3D Viewer
                  </button>
                )}
              </div>

              {property.tour3dUrl ? (
                <div className="aspect-video overflow-hidden rounded-xl border border-slate-200">
                  <iframe src={property.tour3dUrl} title={`${property.title} 3D Tour`} className="h-full w-full" />
                </div>
              ) : linkedTour ? (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-xl bg-[#F5F8FF] border border-blue-100 p-5">
                  <div>
                    <p className="text-sm font-bold text-[#071B45]">{linkedTour.title}</p>
                    <p className="text-xs text-slate-600">
                      {linkedTour.rooms.length} interactive panoramic rooms with floor switching and hotspots.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/3d-tours', linkedTour.id)}
                    className="rounded-lg bg-[#1677F2] px-4 py-2 text-xs font-bold text-white hover:bg-blue-600 shrink-0"
                  >
                    Explore 360° Rooms
                  </button>
                </div>
              ) : (
                <div className="rounded-xl bg-[#F5F8FF] border border-dashed border-slate-300 p-8 text-center text-xs text-slate-600">
                  3D virtual tour pending upload for this listing.
                </div>
              )}
            </div>
          </div>

          {/* RIGHT SIDEBAR: AGENT & INQUIRY FORM */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-20">
            <div className="rounded-2xl bg-white border border-slate-200/90 p-6 space-y-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#0646B8]">
                  Listing Representative
                </p>
                <h2 className="mt-1 text-lg font-extrabold text-[#071B45]">{property.ownerName}</h2>
              </div>

              <PropertyInquiryForm
                propertyId={property.id}
                propertyTitle={property.title}
                assignedAgentId={property.ownerId}
                defaultLocation={`${property.city}, ${property.province}`}
              />
            </div>

            {!property.ownerId.startsWith('sample-') && (
              <div className="rounded-2xl bg-white border border-slate-200/90 p-6 space-y-3">
                <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#071B45]">
                  <MessageSquare className="h-4 w-4 text-[#0646B8]" /> Direct Message Agent
                </h3>
                {dmSent ? (
                  <p className="text-xs text-emerald-700 font-semibold">
                    Message sent! View replies in your Dashboard Messages tab.
                  </p>
                ) : (
                  <form onSubmit={handleQuickMessage} className="space-y-2.5">
                    {dmError && <p className="text-xs text-[#E51B2A]">{dmError}</p>}
                    <textarea
                      required
                      rows={2}
                      value={dmBody}
                      onChange={(e) => setDmBody(e.target.value)}
                      placeholder={
                        firebaseUser
                          ? 'Ask the agent directly about availability...'
                          : 'Sign in to message this listing agent directly...'
                      }
                      className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-lg border border-[#0646B8] py-2 text-xs font-bold text-[#0646B8] hover:bg-[#F5F8FF]"
                    >
                      {firebaseUser ? 'Send Direct Message' : 'Sign In to Message'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
