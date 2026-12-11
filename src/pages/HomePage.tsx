import { useState } from 'react';
import {
  Building2,
  Box,
  Radio,
  ShoppingBag,
  PlayCircle,
  Users,
  Search,
  Bot,
  ArrowRight,
  Play,
  Calendar,
  MapPin,
  Heart,
  Sparkles,
} from 'lucide-react';
import { useApp, type AppRoute } from '../context/AppContext';
import { HERO_IMAGE_URL } from '../data/sampleCatalog';
import { PROPERTY_CATEGORIES } from '../types';
import { PropertyCard } from '../components/PropertyCard';
import { PropertyInquiryForm } from '../components/PropertyInquiryForm';

export function HomePage() {
  const {
    navigate,
    properties,
    videos,
    tours,
    liveSessions,
    communityPosts,
    setAiWidgetOpen,
  } = useApp();

  const [locationQuery, setLocationQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [budgetMax, setBudgetMax] = useState('');

  function handleHeroSearch(e: React.FormEvent) {
    e.preventDefault();
    try {
      sessionStorage.setItem(
        'repc_initial_filter',
        JSON.stringify({
          q: locationQuery.trim(),
          category: selectedCategory,
          maxPrice: budgetMax,
        })
      );
    } catch {
      // ignore
    }
    navigate('/properties');
  }

  const featuredProperties = properties
    .filter((p) => p.isFeatured)
    .concat(properties.filter((p) => !p.isFeatured))
    .slice(0, 6);

  const featuredVideos = videos.slice(0, 3);
  const upcomingLives = liveSessions.slice(0, 3);
  const recentPosts = communityPosts.slice(0, 3);

  const featureCards: {
    title: string;
    desc: string;
    icon: typeof Building2;
    to: AppRoute;
    cta: string;
  }[] = [
    {
      title: 'Property Listings',
      desc: 'Search verified House and Lot, Condominium, Townhouse, Lot, Commercial, and Rental listings nationwide.',
      icon: Building2,
      to: '/properties',
      cta: 'Browse Listings',
    },
    {
      title: '3D House Tours',
      desc: 'Walk through rooms, inspect floor plans, and navigate interactive 360-degree panoramas from any device.',
      icon: Box,
      to: '/3d-tours',
      cta: 'Launch 3D Tours',
    },
    {
      title: 'Live Virtual Tripping',
      desc: 'Join real-time guided neighborhood and model-unit walkthroughs hosted by licensed property advisors.',
      icon: Radio,
      to: '/live-tripping',
      cta: 'Join Tripping',
    },
    {
      title: 'Live Selling',
      desc: 'Watch live inventory showcases with pinned property specs, transparent pricing, and instant inquiry capture.',
      icon: ShoppingBag,
      to: '/live-selling',
      cta: 'Watch Live Selling',
    },
    {
      title: 'House Viewing Videos',
      desc: 'Stream curated property walkthroughs, construction updates, and buyer guides tagged directly to listings.',
      icon: PlayCircle,
      to: '/videos',
      cta: 'Watch Channel',
    },
    {
      title: 'Real Estate Community',
      desc: 'Connect with brokers, developers, and homebuyers sharing verified market advice and inspection tips.',
      icon: Users,
      to: '/community',
      cta: 'Visit Community',
    },
  ];

  return (
    <div className="bg-[#F5F8FF] pb-20 md:pb-0">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#071B45] text-white">
        <img
          src={HERO_IMAGE_URL}
          alt="Modern Philippine luxury residence at twilight"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071B45]/95 via-[#071B45]/85 to-[#0646B8]/55" />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:py-20 lg:px-6 lg:py-24">
          <div className="max-w-3xl space-y-5">
            <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-blue-200">
              <Sparkles className="h-3.5 w-3.5 text-[#1677F2]" />
              Smarter Search · Easier Buying · Better Living
            </p>
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] text-white">
              YOUR DREAM HOME IS JUST A CLICK AWAY!
            </h1>
            <p className="text-sm sm:text-lg text-blue-100 leading-relaxed max-w-2xl">
              Discover properties through immersive house-viewing videos, interactive 3D tours and live virtual property presentations.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => navigate('/properties')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1677F2] px-6 py-3 text-sm font-bold text-white hover:bg-blue-500 transition-colors"
              >
                Explore Properties <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#E51B2A] px-6 py-3 text-sm font-bold text-white hover:bg-red-700 transition-colors"
              >
                LET&apos;S TALK
              </button>
              <button
                type="button"
                onClick={() => setAiWidgetOpen(true)}
                className="inline-flex items-center gap-2 rounded-lg border border-blue-300/40 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur hover:bg-white/20 transition-colors"
              >
                <Bot className="h-4 w-4" /> Ask AI Agent
              </button>
            </div>
          </div>

          {/* SEARCH BAR */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-10 rounded-2xl bg-white p-4 sm:p-5 text-[#071B45] shadow-2xl border border-blue-100"
          >
            <div className="grid gap-3 md:grid-cols-12">
              <div className="md:col-span-4">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Location or Keyword
                </label>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    placeholder="Laguna, Makati, San Pablo, BGC..."
                    className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] pl-9 pr-3 py-2 text-sm focus:border-[#0646B8] focus:outline-none"
                  />
                </div>
              </div>

              <div className="md:col-span-3">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Property Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm focus:border-[#0646B8] focus:outline-none"
                >
                  <option value="All">All Categories</option>
                  {PROPERTY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                  Maximum Budget (PHP)
                </label>
                <select
                  value={budgetMax}
                  onChange={(e) => setBudgetMax(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm focus:border-[#0646B8] focus:outline-none"
                >
                  <option value="">Any Budget</option>
                  <option value="2000000">Up to ₱2,000,000</option>
                  <option value="5000000">Up to ₱5,000,000</option>
                  <option value="10000000">Up to ₱10,000,000</option>
                  <option value="20000000">Up to ₱20,000,000</option>
                </select>
              </div>

              <div className="md:col-span-2 flex items-end">
                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#0646B8] py-2.5 px-4 text-sm font-bold text-white hover:bg-[#1677F2] transition-colors"
                >
                  Search Homes
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* PLATFORM FEATURES */}
      <section className="mx-auto max-w-7xl px-4 py-14 lg:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#0646B8]">
              Complete Real Estate Ecosystem
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#071B45]">
              Six Ways to Experience Properties Online
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/properties')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0646B8] hover:text-[#1677F2]"
          >
            Explore All Tools <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featureCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="flex flex-col justify-between rounded-xl bg-white border border-slate-200/90 p-6 transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-[#F5F8FF] text-[#0646B8]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#071B45]">{card.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{card.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(card.to)}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-[#0646B8] hover:text-[#1677F2]"
                >
                  {card.cta} <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* FEATURED PROPERTIES */}
      <section className="bg-white border-y border-slate-200/80 py-14">
        <div className="mx-auto max-w-7xl px-4 lg:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#0646B8]">
                Verified &amp; Featured Inventory
              </p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#071B45]">
                Featured Properties
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/properties')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0646B8] px-4 py-2 text-xs font-bold text-[#0646B8] hover:bg-[#F5F8FF]"
            >
              View All Listings <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProperties.map((prop) => (
              <PropertyCard key={prop.id} property={prop} />
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED PROPERTY VIDEOS */}
      <section className="mx-auto max-w-7xl px-4 py-14 lg:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#0646B8]">
              Property Video Channel
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#071B45]">
              Featured House Viewing Videos
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/videos')}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0646B8] hover:text-[#1677F2]"
          >
            Open Video Channel <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {featuredVideos.map((vid) => {
            const linkedProp = properties.find((p) => p.id === vid.propertyId);
            return (
              <article
                key={vid.id}
                className="flex flex-col overflow-hidden rounded-xl bg-white border border-slate-200/90"
              >
                <button
                  type="button"
                  onClick={() => navigate('/videos', vid.id)}
                  className="group relative aspect-video w-full overflow-hidden bg-slate-900 text-left"
                >
                  {vid.thumbnailUrl && (
                    <img
                      src={vid.thumbnailUrl}
                      alt={vid.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover:bg-black/35 transition-colors">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E51B2A] text-white shadow-lg">
                      <Play className="h-5 w-5 fill-current ml-0.5" />
                    </span>
                  </div>
                </button>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0646B8]">
                      <span>{vid.category}</span>
                      {vid.isSampleData && (
                        <>
                          <span>·</span>
                          <span className="text-[#E51B2A]">SAMPLE DATA</span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-[#071B45] line-clamp-2">
                      {vid.title}
                    </h3>
                    {linkedProp && (
                      <p className="mt-2 flex items-center gap-1 text-xs text-slate-600 tabular-nums">
                        <MapPin className="h-3.5 w-3.5 text-[#0646B8] shrink-0" />
                        <span>
                          {linkedProp.city}, {linkedProp.province} · ₱
                          {linkedProp.price.toLocaleString('en-PH')}
                        </span>
                      </p>
                    )}
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span className="truncate">{vid.uploaderName}</span>
                    <button
                      type="button"
                      onClick={() =>
                        linkedProp ? navigate('/property', linkedProp.slug) : navigate('/videos', vid.id)
                      }
                      className="font-bold text-[#0646B8] hover:underline shrink-0"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3D VIRTUAL TOURS SPOTLIGHT */}
      <section className="bg-[#071B45] text-white py-14">
        <div className="mx-auto max-w-7xl px-4 lg:px-6 grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-blue-300">
              Interactive 360° &amp; 3D Spatial Walkthroughs
            </p>
            <h2 className="text-2xl sm:text-4xl font-extrabold leading-tight">
              Step Inside Every Room Before Booking an On-Site Tripping
            </h2>
            <p className="text-sm sm:text-base text-blue-100 leading-relaxed">
              Pan across sunlit interiors, zoom into architectural finishes, switch floors, and click room hotspots across {tours.length} interactive virtual tours.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigate('/3d-tours')}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1677F2] px-5 py-3 text-sm font-bold text-white hover:bg-blue-500"
              >
                <Box className="h-4 w-4" /> Launch 3D House Tours
              </button>
              <button
                type="button"
                onClick={() => navigate('/live-tripping')}
                className="inline-flex items-center gap-2 rounded-lg border border-blue-400/40 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
              >
                Schedule Live Tripping
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-blue-800 bg-slate-900 shadow-2xl">
              <div className="relative aspect-video">
                <img
                  src="/src/assets/images/tour_360_living_room_1797018171311.jpg"
                  alt="360-degree interactive interior house tour preview"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#071B45]/80 via-transparent to-transparent flex items-end justify-between p-5">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-200">
                      360° Panorama Ready
                    </p>
                    <p className="text-base font-bold text-white">
                      {tours[0]?.title || 'Interactive House Tour'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/3d-tours')}
                    className="rounded-lg bg-white px-4 py-2 text-xs font-bold text-[#071B45] hover:bg-blue-50"
                  >
                    Enter Tour
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE PROPERTY EVENTS & COMMUNITY */}
      <section className="mx-auto max-w-7xl px-4 py-14 lg:px-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-5">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#E51B2A]">
                Live Tripping &amp; Live Selling
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-[#071B45]">
                Scheduled Live Property Events
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/live-tripping')}
              className="text-xs font-bold text-[#0646B8] hover:underline"
            >
              View All
            </button>
          </div>

          <div className="space-y-4">
            {upcomingLives.map((live) => (
              <div
                key={live.id}
                className="rounded-xl bg-white border border-slate-200/90 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span
                      className={
                        live.status === 'live'
                          ? 'text-[#E51B2A] inline-flex items-center gap-1.5'
                          : 'text-[#0646B8]'
                      }
                    >
                      {live.status === 'live' && (
                        <span className="h-2 w-2 rounded-full bg-[#E51B2A] animate-pulse" />
                      )}
                      {live.status.toUpperCase()}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-600">
                      {live.sessionMode === 'live_tripping' ? 'Live Virtual Tripping' : 'Live Selling'}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#071B45]">{live.title}</h3>
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Calendar className="h-3.5 w-3.5 text-[#0646B8]" />
                    {new Date(live.scheduledAt).toLocaleString('en-PH', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}{' '}
                    · Host: {live.hostName}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/live', live.id)}
                  className="rounded-lg bg-[#0646B8] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#1677F2] whitespace-nowrap shrink-0"
                >
                  Enter Room
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 space-y-5">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#0646B8]">
                Buyer &amp; Broker Discussions
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-[#071B45]">
                Real Estate Community
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/community')}
              className="text-xs font-bold text-[#0646B8] hover:underline"
            >
              Open Feed
            </button>
          </div>

          <div className="space-y-4">
            {recentPosts.map((post) => (
              <article
                key={post.id}
                className="rounded-xl bg-white border border-slate-200/90 p-5 space-y-2"
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-bold text-[#071B45]">{post.authorName}</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Heart className="h-3.5 w-3.5 text-[#E51B2A]" /> {post.likesCount}
                  </span>
                </div>
                {post.title && <h3 className="text-sm font-bold text-[#071B45]">{post.title}</h3>}
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{post.content}</p>
                <button
                  type="button"
                  onClick={() => navigate('/community')}
                  className="text-xs font-bold text-[#0646B8] hover:underline"
                >
                  Join Discussion
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* LET'S TALK CONSULTATION CTA */}
      <section className="bg-white border-t border-slate-200/80 py-14">
        <div className="mx-auto max-w-7xl px-4 lg:px-6 grid gap-10 lg:grid-cols-12 items-start">
          <div className="lg:col-span-5 space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-[#E51B2A]">
              Speak With a Licensed Advisor
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#071B45]">
              Ready to Schedule a Viewing or List Your Property?
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Submit your preferred location, budget range, and contact preference. Every inquiry is tracked in our CRM and assigned directly to our property specialists.
            </p>
            <div className="rounded-xl bg-[#F5F8FF] border border-blue-100 p-4 text-xs text-[#071B45] space-y-1">
              <p className="font-bold">Are you a Broker, Agent, or Developer?</p>
              <p className="text-slate-600">
                Create an advisor account to publish property listings, upload house-viewing videos, and host Live Virtual Tripping sessions.
              </p>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="mt-2 inline-flex items-center gap-1 font-bold text-[#0646B8] hover:underline"
              >
                Register Advisor Account <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl bg-[#F5F8FF] border border-slate-200 p-6 sm:p-8">
            <PropertyInquiryForm />
          </div>
        </div>
      </section>
    </div>
  );
}
