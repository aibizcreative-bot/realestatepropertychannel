import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  LayoutGrid,
  List,
  Map as MapIcon,
  SlidersHorizontal,
  X,
  MapPin,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PROPERTY_CATEGORIES } from '../types';
import { PropertyCard } from '../components/PropertyCard';

type ViewMode = 'grid' | 'list' | 'map';
type SortKey = 'featured' | 'newest' | 'price_asc' | 'price_desc';

const ITEMS_PER_PAGE = 9;

export function PropertiesPage() {
  const { properties, navigate } = useApp();

  const [queryText, setQueryText] = useState('');
  const [category, setCategory] = useState('All');
  const [listingType, setListingType] = useState<'all' | 'for_sale' | 'for_rent'>('all');
  const [province, setProvince] = useState('All');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minBeds, setMinBeds] = useState('');
  const [minBaths, setMinBaths] = useState('');
  const [minParking, setMinParking] = useState('');
  const [minLotSqm, setMinLotSqm] = useState('');
  const [selectedAmenity, setSelectedAmenity] = useState('All');
  const [sortBy, setSortBy] = useState<SortKey>('featured');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [page, setPage] = useState(1);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  // Pick up initial hero search params if redirected from HomePage
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('repc_initial_filter');
      if (raw) {
        const parsed = JSON.parse(raw) as { q?: string; category?: string; maxPrice?: string };
        if (parsed.q) setQueryText(parsed.q);
        if (parsed.category) setCategory(parsed.category);
        if (parsed.maxPrice) setMaxPrice(parsed.maxPrice);
        sessionStorage.removeItem('repc_initial_filter');
      }
    } catch {
      // ignore
    }
  }, []);

  const provinces = useMemo(() => {
    const set = new Set(properties.map((p) => p.province).filter(Boolean));
    return ['All', ...Array.from(set).sort()];
  }, [properties]);

  const allAmenities = useMemo(() => {
    const set = new Set<string>();
    properties.forEach((p) => p.amenities.forEach((a) => set.add(a)));
    return ['All', ...Array.from(set).sort()];
  }, [properties]);

  const filtered = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    const minP = minPrice ? Number(minPrice) : 0;
    const maxP = maxPrice ? Number(maxPrice) : Infinity;
    const beds = minBeds ? Number(minBeds) : 0;
    const baths = minBaths ? Number(minBaths) : 0;
    const park = minParking ? Number(minParking) : 0;
    const lot = minLotSqm ? Number(minLotSqm) : 0;

    const result = properties.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (listingType !== 'all' && p.listingType !== listingType) return false;
      if (province !== 'All' && p.province !== province) return false;
      if (p.price < minP || p.price > maxP) return false;
      if (p.bedrooms < beds) return false;
      if (p.bathrooms < baths) return false;
      if (p.parkingSpaces < park) return false;
      if (Math.max(p.lotAreaSqm, p.floorAreaSqm) < lot) return false;
      if (selectedAmenity !== 'All' && !p.amenities.includes(selectedAmenity)) return false;
      if (q) {
        const hay = `${p.title} ${p.city} ${p.province} ${p.address} ${p.category} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    result.sort((a, b) => {
      if (sortBy === 'price_asc') return a.price - b.price;
      if (sortBy === 'price_desc') return b.price - a.price;
      if (sortBy === 'newest') return b.createdAt.localeCompare(a.createdAt);
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    });

    return result;
  }, [
    properties,
    queryText,
    category,
    listingType,
    province,
    minPrice,
    maxPrice,
    minBeds,
    minBaths,
    minParking,
    minLotSqm,
    selectedAmenity,
    sortBy,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  function clearAll() {
    setQueryText('');
    setCategory('All');
    setListingType('all');
    setProvince('All');
    setMinPrice('');
    setMaxPrice('');
    setMinBeds('');
    setMinBaths('');
    setMinParking('');
    setMinLotSqm('');
    setSelectedAmenity('All');
    setPage(1);
  }

  return (
    <div className="min-h-screen bg-[#F5F8FF] pb-24 md:pb-12">
      <div className="bg-[#071B45] text-white py-10">
        <div className="mx-auto max-w-7xl px-4 lg:px-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-300">
              Philippine Property Marketplace
            </p>
            <h1 className="mt-1 text-2xl sm:text-4xl font-extrabold">Property Search &amp; Listings</h1>
            <p className="mt-1 text-sm text-blue-100">
              Explore all 12 property categories with verified specifications, video walkthroughs, and coordinate maps.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold ${
                viewMode === 'grid' ? 'bg-[#1677F2] text-white' : 'bg-white/10 text-blue-100 hover:bg-white/20'
              }`}
            >
              <LayoutGrid className="h-4 w-4" /> Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold ${
                viewMode === 'list' ? 'bg-[#1677F2] text-white' : 'bg-white/10 text-blue-100 hover:bg-white/20'
              }`}
            >
              <List className="h-4 w-4" /> List
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold ${
                viewMode === 'map' ? 'bg-[#1677F2] text-white' : 'bg-white/10 text-blue-100 hover:bg-white/20'
              }`}
            >
              <MapIcon className="h-4 w-4" /> Map View
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6">
        {/* TOP SEARCH + MOBILE FILTER TOGGLE */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              value={queryText}
              onChange={(e) => {
                setQueryText(e.target.value);
                setPage(1);
              }}
              placeholder="Search by title, city, province, subdivision, or keyword..."
              className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-[#071B45] focus:border-[#0646B8] focus:outline-none"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#071B45] focus:border-[#0646B8] focus:outline-none"
          >
            <option value="featured">Sort: Featured First</option>
            <option value="newest">Sort: Newest Listings</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <button
            type="button"
            onClick={() => setShowFiltersMobile(!showFiltersMobile)}
            className="lg:hidden inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-[#071B45]"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#0646B8]" /> Filters
          </button>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* FILTER SIDEBAR */}
          <aside
            className={`lg:col-span-3 rounded-2xl bg-white border border-slate-200/90 p-5 space-y-4 ${
              showFiltersMobile ? 'block' : 'hidden lg:block'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-sm font-extrabold text-[#071B45]">Property Filters</h2>
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#E51B2A] hover:underline"
              >
                <X className="h-3.5 w-3.5" /> Reset
              </button>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#071B45] mb-1">Listing Type</label>
              <div className="grid grid-cols-3 gap-1.5 text-xs font-semibold">
                {(['all', 'for_sale', 'for_rent'] as const).map((lt) => (
                  <button
                    key={lt}
                    type="button"
                    onClick={() => {
                      setListingType(lt);
                      setPage(1);
                    }}
                    className={`rounded-lg py-2 border ${
                      listingType === lt
                        ? 'bg-[#0646B8] text-white border-[#0646B8]'
                        : 'bg-[#F5F8FF] text-[#071B45] border-slate-200'
                    }`}
                  >
                    {lt === 'all' ? 'All' : lt === 'for_sale' ? 'For Sale' : 'For Rent'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#071B45] mb-1">Category (12 Types)</label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs font-medium text-[#071B45]"
              >
                <option value="All">All Categories</option>
                {PROPERTY_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#071B45] mb-1">Province / Region</label>
              <select
                value={province}
                onChange={(e) => {
                  setProvince(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs font-medium text-[#071B45]"
              >
                {provinces.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-bold text-[#071B45] mb-1">Min Price (₱)</label>
                <input
                  type="number"
                  min={0}
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-2.5 py-2 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#071B45] mb-1">Max Price (₱)</label>
                <input
                  type="number"
                  min={0}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Any"
                  className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-2.5 py-2 text-xs tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-bold text-[#071B45] mb-1">Min Bed</label>
                <input
                  type="number"
                  min={0}
                  value={minBeds}
                  onChange={(e) => setMinBeds(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-2 py-1.5 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#071B45] mb-1">Min Bath</label>
                <input
                  type="number"
                  min={0}
                  value={minBaths}
                  onChange={(e) => setMinBaths(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-2 py-1.5 text-xs tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#071B45] mb-1">Parking</label>
                <input
                  type="number"
                  min={0}
                  value={minParking}
                  onChange={(e) => setMinParking(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-2 py-1.5 text-xs tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#071B45] mb-1">Min Floor/Lot Area (sqm)</label>
              <input
                type="number"
                min={0}
                value={minLotSqm}
                onChange={(e) => setMinLotSqm(e.target.value)}
                placeholder="e.g. 80"
                className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#071B45] mb-1">Amenity</label>
              <select
                value={selectedAmenity}
                onChange={(e) => setSelectedAmenity(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs font-medium text-[#071B45]"
              >
                {allAmenities.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>
          </aside>

          {/* RESULTS AREA */}
          <div className="lg:col-span-9 space-y-6">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
              <span className="tabular-nums">
                Showing {paginated.length} of {filtered.length} matching properties
              </span>
              {filtered.length !== properties.length && (
                <button type="button" onClick={clearAll} className="text-[#0646B8] hover:underline">
                  Clear all filters
                </button>
              )}
            </div>

            {filtered.length === 0 ? (
              <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center space-y-3">
                <p className="text-base font-bold text-[#071B45]">
                  No properties matched your current filter selection.
                </p>
                <p className="text-xs text-slate-600">
                  Try widening your budget range or resetting your category filters.
                </p>
                <button
                  type="button"
                  onClick={clearAll}
                  className="rounded-lg bg-[#0646B8] px-5 py-2.5 text-xs font-bold text-white"
                >
                  Show All Properties
                </button>
              </div>
            ) : viewMode === 'map' ? (
              <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
                <div className="bg-[#071B45] px-5 py-3 text-white flex items-center justify-between text-xs">
                  <span className="font-bold">Interactive Coordinate Locator</span>
                  <span className="text-blue-200">Click any property pin to inspect coordinates or open details</span>
                </div>
                <div className="grid md:grid-cols-12">
                  <div className="md:col-span-7 relative min-h-[380px] bg-gradient-to-br from-[#F5F8FF] via-blue-50 to-slate-100 p-6 border-b md:border-b-0 md:border-r border-slate-200">
                    <div className="text-[11px] font-semibold text-slate-500 mb-3">
                      Philippine Coordinate Distribution ({filtered.length} properties)
                    </div>
                    <div className="relative h-80 w-full rounded-xl border border-blue-200/80 bg-white/80 overflow-hidden">
                      {filtered.map((prop, idx) => {
                        const lat = prop.lat ?? 14.3 + idx * 0.08;
                        const lng = prop.lng ?? 121.1 + idx * 0.08;
                        // Normalize around Southern Luzon / Metro Manila bounds
                        const leftPct = Math.min(88, Math.max(10, ((lng - 120.8) / 0.8) * 80 + 10));
                        const topPct = Math.min(86, Math.max(12, 88 - ((lat - 13.9) / 0.9) * 75));
                        return (
                          <button
                            key={prop.id}
                            type="button"
                            onClick={() => navigate('/property', prop.slug)}
                            style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                            className="absolute -translate-x-1/2 -translate-y-1/2 group z-10"
                          >
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#0646B8] px-2.5 py-1 text-[11px] font-bold text-white shadow-md group-hover:bg-[#E51B2A] transition-colors tabular-nums whitespace-nowrap">
                              <MapPin className="h-3 w-3" />
                              ₱{(prop.price / 1000000).toFixed(1)}M
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="md:col-span-5 max-h-[440px] overflow-y-auto divide-y divide-slate-100">
                    {filtered.map((prop) => (
                      <div key={prop.id} className="p-4 space-y-1.5 hover:bg-[#F5F8FF]">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-[#071B45]">{prop.title}</h3>
                          <span className="font-mono text-xs font-bold text-[#0646B8] tabular-nums shrink-0">
                            ₱{prop.price.toLocaleString('en-PH')}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">
                          {prop.address}, {prop.city}, {prop.province}
                        </p>
                        <div className="flex items-center gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => navigate('/property', prop.slug)}
                            className="text-xs font-bold text-[#0646B8] hover:underline"
                          >
                            View Property
                          </button>
                          {prop.lat !== undefined && prop.lng !== undefined && (
                            <a
                              href={`https://www.google.com/maps?q=${prop.lat},${prop.lng}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#071B45]"
                            >
                              Google Maps <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : viewMode === 'list' ? (
              <div className="space-y-4">
                {paginated.map((prop) => (
                  <article
                    key={prop.id}
                    className="flex flex-col sm:flex-row overflow-hidden rounded-xl bg-white border border-slate-200/90"
                  >
                    <div className="sm:w-64 aspect-[4/3] sm:aspect-auto bg-slate-100 shrink-0">
                      <img
                        src={prop.coverImageUrl}
                        alt={prop.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex-1 p-5 flex flex-col justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-bold text-[#0646B8]">
                            {prop.listingType === 'for_sale' ? 'For Sale' : 'For Rent'}
                          </span>
                          <span>·</span>
                          <span>{prop.category}</span>
                          {prop.isSampleData && (
                            <>
                              <span>·</span>
                              <span className="font-bold text-[#E51B2A]">SAMPLE DATA</span>
                            </>
                          )}
                        </div>
                        <h3 className="mt-1 text-lg font-bold text-[#071B45]">{prop.title}</h3>
                        <p className="text-xs text-slate-600">
                          {prop.address}, {prop.city}, {prop.province}
                        </p>
                        <p className="mt-2 text-xs text-slate-600 line-clamp-2">{prop.description}</p>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                        <p className="font-mono text-lg font-bold text-[#071B45] tabular-nums">
                          ₱{prop.price.toLocaleString('en-PH')}
                          {prop.listingType === 'for_rent' && ' / mo'}
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate('/property', prop.slug)}
                          className="rounded-lg bg-[#0646B8] px-4 py-2 text-xs font-bold text-white hover:bg-[#1677F2]"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {paginated.map((prop) => (
                  <PropertyCard key={prop.id} property={prop} />
                ))}
              </div>
            )}

            {/* PAGINATION */}
            {totalPages > 1 && viewMode !== 'map' && (
              <div className="flex items-center justify-center gap-2 pt-4">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    className={`h-9 w-9 rounded-lg text-xs font-bold tabular-nums ${
                      p === safePage
                        ? 'bg-[#0646B8] text-white'
                        : 'bg-white border border-slate-200 text-[#071B45] hover:bg-[#F5F8FF]'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
