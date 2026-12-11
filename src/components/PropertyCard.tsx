import { useState } from 'react';
import { BedDouble, Bath, Car, Heart, MapPin, Maximize2, Building2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Property } from '../types';

export function PropertyCard({ property }: { property: Property }) {
  const { navigate, favoriteIds, toggleFavorite } = useApp();
  const [imgFailed, setImgFailed] = useState(false);

  const isSaved = favoriteIds.includes(property.id);

  const formattedPrice = new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0,
  }).format(property.price);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl bg-white border border-slate-200/90 transition-transform duration-200 hover:-translate-y-0.5">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        {property.coverImageUrl && !imgFailed ? (
          <img
            src={property.coverImageUrl}
            alt={`${property.title} in ${property.city}, ${property.province}`}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F5F8FF] to-blue-100 text-[#0646B8] p-4 text-center">
            <Building2 className="h-8 w-8 mb-2 opacity-70" />
            <span className="text-xs font-semibold text-[#071B45] line-clamp-1">{property.title}</span>
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(property.id);
          }}
          aria-label={isSaved ? 'Remove from favorites' : 'Save to favorites'}
          className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#0646B8] shadow-sm hover:bg-white transition-colors"
        >
          <Heart className={`h-4 w-4 ${isSaved ? 'fill-[#E51B2A] text-[#E51B2A]' : ''}`} />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500">
            <span className="font-semibold text-[#0646B8]">
              {property.listingType === 'for_sale' ? 'For Sale' : 'For Rent'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{property.category}</span>
            {property.isSampleData && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-bold text-[#E51B2A]">SAMPLE DATA</span>
              </>
            )}
          </div>

          <h3 className="mt-1.5 text-base font-bold text-[#071B45] line-clamp-1">
            {property.title}
          </h3>

          <p className="mt-1 flex items-center gap-1 text-xs text-slate-600">
            <MapPin className="h-3.5 w-3.5 text-[#0646B8] shrink-0" />
            <span className="truncate">
              {property.city}, {property.province}
            </span>
          </p>

          <p className="mt-3 font-mono text-xl font-bold text-[#071B45] tabular-nums">
            {formattedPrice}
            {property.listingType === 'for_rent' && (
              <span className="text-xs font-sans font-normal text-slate-500"> / mo</span>
            )}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 space-y-3">
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 tabular-nums">
            {property.bedrooms > 0 && (
              <span className="inline-flex items-center gap-1">
                <BedDouble className="h-4 w-4 text-[#0646B8]" /> {property.bedrooms} Bed
              </span>
            )}
            {property.bathrooms > 0 && (
              <span className="inline-flex items-center gap-1">
                <Bath className="h-4 w-4 text-[#0646B8]" /> {property.bathrooms} Bath
              </span>
            )}
            {property.parkingSpaces > 0 && (
              <span className="inline-flex items-center gap-1">
                <Car className="h-4 w-4 text-[#0646B8]" /> {property.parkingSpaces}
              </span>
            )}
            {(property.lotAreaSqm > 0 || property.floorAreaSqm > 0) && (
              <span className="inline-flex items-center gap-1">
                <Maximize2 className="h-3.5 w-3.5 text-[#0646B8]" />
                {property.floorAreaSqm > 0 ? `${property.floorAreaSqm} sqm` : `${property.lotAreaSqm} sqm lot`}
              </span>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500 truncate">{property.ownerName}</span>
            <button
              type="button"
              onClick={() => navigate('/property', property.slug)}
              className="rounded-lg bg-[#0646B8] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1677F2] transition-colors whitespace-nowrap shrink-0"
            >
              View Property
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
