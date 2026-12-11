export type UserRole = 'buyer' | 'agent' | 'developer' | 'super_admin';

export type ListingType = 'for_sale' | 'for_rent';

export type ListingStatus = 'draft' | 'pending_approval' | 'published' | 'rejected' | 'sold';

export type LeadStatus =
  | 'new'
  | 'contacted'
  | 'interested'
  | 'viewing_scheduled'
  | 'negotiation'
  | 'closed_won'
  | 'closed_lost';

export type LiveStatus = 'upcoming' | 'live' | 'completed' | 'cancelled';

export const PROPERTY_CATEGORIES = [
  'House and Lot',
  'Condominium',
  'Townhouse',
  'Apartment',
  'Residential Lot',
  'Commercial Property',
  'Agricultural Land',
  'Industrial Property',
  'Commercial Lot',
  'Farm Property',
  'Rental Property',
  'Foreclosed Property',
] as const;

export const VIDEO_CATEGORIES = [
  'House Tours',
  'Condominium Tours',
  'Property Walkthroughs',
  'Construction Updates',
  'Investment Opportunities',
  'Property Reviews',
  'Real Estate Tips',
] as const;

export interface UserAccount {
  uid: string;
  fullName: string;
  email: string;
  mobile?: string;
  role: UserRole;
  isSuspended: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AgentProfile {
  uid: string;
  displayName: string;
  brokerageName?: string;
  licenseNumber?: string;
  bio?: string;
  roleType: 'agent' | 'developer';
  isVerified: boolean;
  updatedAt: string;
}

export interface Property {
  id: string;
  ownerId: string;
  ownerName: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  listingType: ListingType;
  price: number;
  address: string;
  city: string;
  province: string;
  lat?: number;
  lng?: number;
  bedrooms: number;
  bathrooms: number;
  parkingSpaces: number;
  floorAreaSqm: number;
  lotAreaSqm: number;
  amenities: string[];
  coverImageUrl: string;
  videoUrl?: string;
  tour3dUrl?: string;
  status: ListingStatus;
  isFeatured: boolean;
  isSampleData: boolean;
  viewsCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface PropertyVideo {
  id: string;
  uploaderId: string;
  uploaderName: string;
  propertyId?: string;
  title: string;
  category: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  viewsCount: number;
  likesCount: number;
  isFeatured: boolean;
  isSampleData: boolean;
  createdAt: string;
}

export interface VideoComment {
  id: string;
  videoId: string;
  userId: string;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface TourHotspot {
  x: number;
  y: number;
  label: string;
  targetRoomId: string;
}

export interface TourRoom {
  id: string;
  name: string;
  floor: string;
  imageUrl: string;
  hotspots: TourHotspot[];
}

export interface VirtualTour {
  id: string;
  propertyId: string;
  createdBy: string;
  title: string;
  tourType: 'embed_3d' | 'panorama_360';
  embedUrl?: string;
  rooms: TourRoom[];
  isSampleData: boolean;
  createdAt: string;
}

export interface LiveSession {
  id: string;
  hostId: string;
  hostName: string;
  propertyId?: string;
  pinnedPropertyId?: string;
  title: string;
  description: string;
  sessionMode: 'live_tripping' | 'live_selling';
  streamProvider: 'youtube_live' | 'zoom' | 'webrtc';
  streamUrlOrRoom: string;
  recordingUrl?: string;
  scheduledAt: string;
  status: LiveStatus;
  viewerCount: number;
  isSampleData: boolean;
  createdAt: string;
}

export interface Lead {
  id: string;
  propertyId?: string;
  propertyTitle?: string;
  assignedAgentId?: string;
  buyerUserId?: string;
  fullName: string;
  email: string;
  mobile: string;
  preferredLocation?: string;
  budgetRange?: string;
  preferredContactMethod: 'mobile' | 'email' | 'viber' | 'whatsapp';
  message?: string;
  consentGiven: boolean;
  status: LeadStatus;
  internalNotes?: string;
  followUpAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  title?: string;
  content: string;
  imageUrl?: string;
  likesCount: number;
  isRemoved: boolean;
  isSampleData: boolean;
  createdAt: string;
}

export interface CommunityComment {
  id: string;
  postId: string;
  userId: string;
  authorName: string;
  body: string;
  isRemoved: boolean;
  createdAt: string;
}

export interface CommunityReport {
  id: string;
  postId: string;
  reporterId: string;
  reason: string;
  status: 'open' | 'resolved' | 'dismissed';
  createdAt: string;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  recipientId: string;
  senderName: string;
  propertyId?: string;
  body: string;
  isRead: boolean;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  linkUrl?: string;
  isRead: boolean;
  createdAt: string;
}

export interface PlatformSetting {
  contactEmail: string;
  contactPhone: string;
  officeAddress: string;
  facebookUrl?: string;
  youtubeUrl?: string;
  aiPersonaNote?: string;
  monetizationEnabled: boolean;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  actorId: string;
  action: string;
  targetCollection: string;
  targetId: string;
  summary: string;
  createdAt: string;
}
