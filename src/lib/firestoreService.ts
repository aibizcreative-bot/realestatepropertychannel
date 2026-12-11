import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import type {
  AgentProfile,
  AppNotification,
  AuditLog,
  CommunityComment,
  CommunityPost,
  CommunityReport,
  DirectMessage,
  Lead,
  LeadStatus,
  ListingStatus,
  LiveSession,
  LiveStatus,
  PlatformSetting,
  Property,
  PropertyVideo,
  UserAccount,
  UserRole,
  VideoComment,
  VirtualTour,
} from '../types';

function toIso(val: unknown): string {
  if (!val) return new Date().toISOString();
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null && 'seconds' in val) {
    return new Date((val as { seconds: number }).seconds * 1000).toISOString();
  }
  return new Date().toISOString();
}

function makeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 9);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '_');
}

function omitUndefined<T extends Record<string, unknown>>(obj: T): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined && v !== '') {
      out[k] = v;
    }
  }
  return out as Partial<T>;
}

// ================================
// USERS & AGENT PROFILES
// ================================
export async function fetchUserAccount(uid: string): Promise<UserAccount | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: d.uid,
      fullName: d.fullName,
      email: d.email,
      mobile: d.mobile,
      role: d.role,
      isSuspended: Boolean(d.isSuspended),
      createdAt: toIso(d.createdAt),
      updatedAt: toIso(d.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createUserAccount(params: {
  uid: string;
  fullName: string;
  email: string;
  mobile?: string;
  role: UserRole;
  brokerageName?: string;
  licenseNumber?: string;
}): Promise<UserAccount> {
  const path = `users/${params.uid}`;
  try {
    const payload = omitUndefined({
      uid: params.uid,
      fullName: params.fullName.trim().slice(0, 120) || 'Member',
      email: params.email,
      mobile: params.mobile?.trim().slice(0, 32),
      role: params.role,
      isSuspended: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'users', params.uid), payload);

    if (params.role === 'agent' || params.role === 'developer') {
      const agentPayload = omitUndefined({
        uid: params.uid,
        displayName: params.fullName.trim().slice(0, 120) || 'Real Estate Advisor',
        brokerageName: params.brokerageName?.trim().slice(0, 140),
        licenseNumber: params.licenseNumber?.trim().slice(0, 80),
        roleType: params.role,
        isVerified: false,
        updatedAt: serverTimestamp(),
      });
      await setDoc(doc(db, 'agentProfiles', params.uid), agentPayload);
    }

    const created = await fetchUserAccount(params.uid);
    return (
      created ?? {
        uid: params.uid,
        fullName: params.fullName,
        email: params.email,
        mobile: params.mobile,
        role: params.role,
        isSuspended: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserProfile(
  uid: string,
  updates: { fullName: string; mobile?: string }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(
      doc(db, 'users', uid),
      omitUndefined({
        fullName: updates.fullName.trim().slice(0, 120),
        mobile: updates.mobile?.trim().slice(0, 32),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function upsertAgentProfile(
  uid: string,
  data: {
    displayName: string;
    brokerageName?: string;
    licenseNumber?: string;
    bio?: string;
    roleType: 'agent' | 'developer';
  }
): Promise<void> {
  const path = `agentProfiles/${uid}`;
  try {
    const existingSnap = await getDoc(doc(db, 'agentProfiles', uid));
    const payload = omitUndefined({
      uid,
      displayName: data.displayName.trim().slice(0, 120),
      brokerageName: data.brokerageName?.trim().slice(0, 140),
      licenseNumber: data.licenseNumber?.trim().slice(0, 80),
      bio: data.bio?.trim().slice(0, 1000),
      roleType: data.roleType,
      isVerified: existingSnap.exists() ? Boolean(existingSnap.data().isVerified) : false,
      updatedAt: serverTimestamp(),
    });
    if (existingSnap.exists()) {
      await updateDoc(doc(db, 'agentProfiles', uid), payload);
    } else {
      await setDoc(doc(db, 'agentProfiles', uid), payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listAgentProfiles(): Promise<AgentProfile[]> {
  try {
    const snap = await getDocs(query(collection(db, 'agentProfiles'), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: data.uid,
        displayName: data.displayName,
        brokerageName: data.brokerageName,
        licenseNumber: data.licenseNumber,
        bio: data.bio,
        roleType: data.roleType,
        isVerified: Boolean(data.isVerified),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'agentProfiles');
  }
}

export async function adminListAllUsers(): Promise<UserAccount[]> {
  try {
    const snap = await getDocs(query(collection(db, 'users'), limit(100)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: data.uid,
        fullName: data.fullName,
        email: data.email,
        mobile: data.mobile,
        role: data.role,
        isSuspended: Boolean(data.isSuspended),
        createdAt: toIso(data.createdAt),
        updatedAt: toIso(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function adminUpdateUser(
  uid: string,
  updates: { role?: UserRole; isSuspended?: boolean }
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid), {
      ...updates,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

// ================================
// PROPERTIES
// ================================
function mapProperty(id: string, d: Record<string, unknown>): Property {
  return {
    id,
    ownerId: String(d.ownerId || ''),
    ownerName: String(d.ownerName || 'Verified Advisor'),
    slug: String(d.slug || id),
    title: String(d.title || ''),
    description: String(d.description || ''),
    category: String(d.category || 'House and Lot'),
    listingType: (d.listingType as Property['listingType']) || 'for_sale',
    price: Number(d.price || 0),
    address: String(d.address || ''),
    city: String(d.city || ''),
    province: String(d.province || ''),
    lat: typeof d.lat === 'number' ? d.lat : undefined,
    lng: typeof d.lng === 'number' ? d.lng : undefined,
    bedrooms: Number(d.bedrooms || 0),
    bathrooms: Number(d.bathrooms || 0),
    parkingSpaces: Number(d.parkingSpaces || 0),
    floorAreaSqm: Number(d.floorAreaSqm || 0),
    lotAreaSqm: Number(d.lotAreaSqm || 0),
    amenities: Array.isArray(d.amenities) ? (d.amenities as string[]) : [],
    coverImageUrl: String(d.coverImageUrl || ''),
    videoUrl: typeof d.videoUrl === 'string' ? d.videoUrl : undefined,
    tour3dUrl: typeof d.tour3dUrl === 'string' ? d.tour3dUrl : undefined,
    status: (d.status as ListingStatus) || 'published',
    isFeatured: Boolean(d.isFeatured),
    isSampleData: Boolean(d.isSampleData),
    viewsCount: Number(d.viewsCount || 0),
    createdAt: toIso(d.createdAt),
    updatedAt: toIso(d.updatedAt),
  };
}

export async function listPublishedProperties(): Promise<Property[]> {
  try {
    const q = query(
      collection(db, 'properties'),
      where('status', '==', 'published'),
      limit(60)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapProperty(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'properties');
  }
}

export async function listOwnerProperties(ownerId: string): Promise<Property[]> {
  try {
    const q = query(collection(db, 'properties'), where('ownerId', '==', ownerId), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapProperty(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'properties');
  }
}

export async function adminListAllProperties(): Promise<Property[]> {
  try {
    const q = query(collection(db, 'properties'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapProperty(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'properties');
  }
}

export async function createPropertyListing(
  input: Omit<Property, 'id' | 'slug' | 'viewsCount' | 'createdAt' | 'updatedAt'>
): Promise<Property> {
  const id = makeId('prop');
  const slugBase = input.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const slug = `${slugBase}-${id.slice(-6)}`;

  try {
    const payload = omitUndefined({
      ownerId: input.ownerId,
      ownerName: input.ownerName.slice(0, 120),
      slug,
      title: input.title.trim().slice(0, 160),
      description: input.description.trim().slice(0, 4000),
      category: input.category,
      listingType: input.listingType,
      price: Number(input.price),
      address: input.address.trim().slice(0, 240),
      city: input.city.trim().slice(0, 80),
      province: input.province.trim().slice(0, 80),
      lat: input.lat,
      lng: input.lng,
      bedrooms: Math.max(0, Math.round(input.bedrooms)),
      bathrooms: Math.max(0, Math.round(input.bathrooms)),
      parkingSpaces: Math.max(0, Math.round(input.parkingSpaces)),
      floorAreaSqm: Math.max(0, Number(input.floorAreaSqm || 0)),
      lotAreaSqm: Math.max(0, Number(input.lotAreaSqm || 0)),
      amenities: input.amenities.slice(0, 20),
      coverImageUrl: input.coverImageUrl?.trim().slice(0, 600),
      videoUrl: input.videoUrl?.trim().slice(0, 600),
      tour3dUrl: input.tour3dUrl?.trim().slice(0, 600),
      status: input.status,
      isFeatured: Boolean(input.isFeatured),
      isSampleData: Boolean(input.isSampleData),
      viewsCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, 'properties', id), payload);
    return {
      ...input,
      id,
      slug,
      viewsCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `properties/${id}`);
  }
}

export async function updatePropertyListing(
  id: string,
  updates: Partial<Property>
): Promise<void> {
  try {
    const clean = omitUndefined({
      ...updates,
      updatedAt: serverTimestamp(),
    } as Record<string, unknown>);
    delete clean.id;
    delete clean.ownerId;
    delete clean.createdAt;
    await updateDoc(doc(db, 'properties', id), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `properties/${id}`);
  }
}

export async function deletePropertyListing(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'properties', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `properties/${id}`);
  }
}

// ================================
// FAVORITES
// ================================
export async function listUserFavorites(userId: string): Promise<string[]> {
  try {
    const q = query(collection(db, 'favorites'), where('userId', '==', userId), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => String(d.data().propertyId));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'favorites');
  }
}

export async function setFavoriteProperty(
  userId: string,
  propertyId: string,
  shouldSave: boolean
): Promise<void> {
  const favId = `${userId}_${propertyId}`.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  try {
    if (shouldSave) {
      await setDoc(doc(db, 'favorites', favId), {
        userId,
        propertyId,
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(doc(db, 'favorites', favId));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `favorites/${favId}`);
  }
}

// ================================
// VIDEOS & COMMENTS
// ================================
export async function listPropertyVideos(): Promise<PropertyVideo[]> {
  try {
    const q = query(collection(db, 'propertyVideos'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        uploaderId: String(data.uploaderId),
        uploaderName: String(data.uploaderName),
        propertyId: data.propertyId ? String(data.propertyId) : undefined,
        title: String(data.title),
        category: String(data.category),
        description: String(data.description || ''),
        videoUrl: String(data.videoUrl),
        thumbnailUrl: String(data.thumbnailUrl || ''),
        viewsCount: Number(data.viewsCount || 0),
        likesCount: Number(data.likesCount || 0),
        isFeatured: Boolean(data.isFeatured),
        isSampleData: Boolean(data.isSampleData),
        createdAt: toIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'propertyVideos');
  }
}

export async function createPropertyVideo(
  input: Omit<PropertyVideo, 'id' | 'viewsCount' | 'likesCount' | 'createdAt'>
): Promise<PropertyVideo> {
  const id = makeId('vid');
  try {
    await setDoc(
      doc(db, 'propertyVideos', id),
      omitUndefined({
        uploaderId: input.uploaderId,
        uploaderName: input.uploaderName.slice(0, 120),
        propertyId: input.propertyId,
        title: input.title.trim().slice(0, 160),
        category: input.category,
        description: input.description.trim().slice(0, 2000),
        videoUrl: input.videoUrl.trim().slice(0, 600),
        thumbnailUrl: input.thumbnailUrl?.trim().slice(0, 600),
        viewsCount: 0,
        likesCount: 0,
        isFeatured: Boolean(input.isFeatured),
        isSampleData: Boolean(input.isSampleData),
        createdAt: serverTimestamp(),
      })
    );
    return {
      ...input,
      id,
      viewsCount: 0,
      likesCount: 0,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `propertyVideos/${id}`);
  }
}

export async function toggleVideoLike(videoId: string, currentLikes: number, delta: 1 | -1): Promise<void> {
  try {
    await updateDoc(doc(db, 'propertyVideos', videoId), {
      likesCount: Math.max(0, currentLikes + delta),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `propertyVideos/${videoId}`);
  }
}

export async function listVideoComments(videoId: string): Promise<VideoComment[]> {
  try {
    const q = query(
      collection(db, 'videoComments'),
      where('videoId', '==', videoId),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          videoId: String(data.videoId),
          userId: String(data.userId),
          authorName: String(data.authorName),
          body: String(data.body),
          createdAt: toIso(data.createdAt),
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'videoComments');
  }
}

export async function createVideoComment(
  input: Omit<VideoComment, 'id' | 'createdAt'>
): Promise<VideoComment> {
  const id = makeId('vc');
  try {
    await setDoc(doc(db, 'videoComments', id), {
      videoId: input.videoId,
      userId: input.userId,
      authorName: input.authorName.slice(0, 120),
      body: input.body.trim().slice(0, 1000),
      createdAt: serverTimestamp(),
    });
    return {
      ...input,
      id,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `videoComments/${id}`);
  }
}

// ================================
// VIRTUAL 3D / 360 TOURS
// ================================
export async function listVirtualTours(): Promise<VirtualTour[]> {
  try {
    const q = query(collection(db, 'virtualTours'), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        propertyId: String(data.propertyId),
        createdBy: String(data.createdBy),
        title: String(data.title),
        tourType: data.tourType,
        embedUrl: data.embedUrl,
        rooms: Array.isArray(data.rooms) ? data.rooms : [],
        isSampleData: Boolean(data.isSampleData),
        createdAt: toIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'virtualTours');
  }
}

export async function createVirtualTour(
  input: Omit<VirtualTour, 'id' | 'createdAt'>
): Promise<VirtualTour> {
  const id = makeId('tour');
  try {
    await setDoc(
      doc(db, 'virtualTours', id),
      omitUndefined({
        propertyId: input.propertyId,
        createdBy: input.createdBy,
        title: input.title.trim().slice(0, 160),
        tourType: input.tourType,
        embedUrl: input.embedUrl?.trim().slice(0, 600),
        rooms: input.rooms.slice(0, 10),
        isSampleData: Boolean(input.isSampleData),
        createdAt: serverTimestamp(),
      })
    );
    return { ...input, id, createdAt: new Date().toISOString() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `virtualTours/${id}`);
  }
}

// ================================
// LIVE SESSIONS
// ================================
export async function listLiveSessions(): Promise<LiveSession[]> {
  try {
    const q = query(collection(db, 'liveSessions'), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        hostId: String(data.hostId),
        hostName: String(data.hostName),
        propertyId: data.propertyId,
        pinnedPropertyId: data.pinnedPropertyId,
        title: String(data.title),
        description: String(data.description || ''),
        sessionMode: data.sessionMode,
        streamProvider: data.streamProvider,
        streamUrlOrRoom: String(data.streamUrlOrRoom),
        recordingUrl: data.recordingUrl,
        scheduledAt: String(data.scheduledAt),
        status: data.status as LiveStatus,
        viewerCount: Number(data.viewerCount || 0),
        isSampleData: Boolean(data.isSampleData),
        createdAt: toIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'liveSessions');
  }
}

export async function createLiveSession(
  input: Omit<LiveSession, 'id' | 'viewerCount' | 'createdAt'>
): Promise<LiveSession> {
  const id = makeId('live');
  try {
    await setDoc(
      doc(db, 'liveSessions', id),
      omitUndefined({
        hostId: input.hostId,
        hostName: input.hostName.slice(0, 120),
        propertyId: input.propertyId,
        pinnedPropertyId: input.pinnedPropertyId,
        title: input.title.trim().slice(0, 160),
        description: input.description.trim().slice(0, 1500),
        sessionMode: input.sessionMode,
        streamProvider: input.streamProvider,
        streamUrlOrRoom: input.streamUrlOrRoom.trim().slice(0, 600),
        recordingUrl: input.recordingUrl?.trim().slice(0, 600),
        scheduledAt: input.scheduledAt,
        status: input.status,
        viewerCount: 0,
        isSampleData: Boolean(input.isSampleData),
        createdAt: serverTimestamp(),
      })
    );
    return {
      ...input,
      id,
      viewerCount: 0,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `liveSessions/${id}`);
  }
}

export async function updateLiveSession(
  id: string,
  updates: Partial<Pick<LiveSession, 'status' | 'pinnedPropertyId' | 'recordingUrl'>>
): Promise<void> {
  try {
    await updateDoc(doc(db, 'liveSessions', id), omitUndefined(updates as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `liveSessions/${id}`);
  }
}

// ================================
// LEADS & CRM
// ================================
function mapLead(id: string, data: Record<string, unknown>): Lead {
  return {
    id,
    propertyId: data.propertyId ? String(data.propertyId) : undefined,
    propertyTitle: data.propertyTitle ? String(data.propertyTitle) : undefined,
    assignedAgentId: data.assignedAgentId ? String(data.assignedAgentId) : undefined,
    buyerUserId: data.buyerUserId ? String(data.buyerUserId) : undefined,
    fullName: String(data.fullName),
    email: String(data.email),
    mobile: String(data.mobile),
    preferredLocation: data.preferredLocation ? String(data.preferredLocation) : undefined,
    budgetRange: data.budgetRange ? String(data.budgetRange) : undefined,
    preferredContactMethod: (data.preferredContactMethod as Lead['preferredContactMethod']) || 'mobile',
    message: data.message ? String(data.message) : undefined,
    consentGiven: Boolean(data.consentGiven),
    status: (data.status as LeadStatus) || 'new',
    internalNotes: data.internalNotes ? String(data.internalNotes) : undefined,
    followUpAt: data.followUpAt ? String(data.followUpAt) : undefined,
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  };
}

export async function submitInquiryLead(
  input: Omit<Lead, 'id' | 'status' | 'createdAt' | 'updatedAt'>
): Promise<Lead> {
  const id = makeId('lead');
  try {
    await setDoc(
      doc(db, 'leads', id),
      omitUndefined({
        propertyId: input.propertyId,
        propertyTitle: input.propertyTitle?.slice(0, 180),
        assignedAgentId: input.assignedAgentId,
        buyerUserId: input.buyerUserId,
        fullName: input.fullName.trim().slice(0, 120),
        email: input.email.trim().slice(0, 180),
        mobile: input.mobile.trim().slice(0, 32),
        preferredLocation: input.preferredLocation?.trim().slice(0, 160),
        budgetRange: input.budgetRange?.trim().slice(0, 80),
        preferredContactMethod: input.preferredContactMethod,
        message: input.message?.trim().slice(0, 2000),
        consentGiven: true,
        status: 'new',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
    return {
      ...input,
      id,
      status: 'new',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `leads/${id}`);
  }
}

export async function listLeadsForBuyer(uid: string): Promise<Lead[]> {
  try {
    const q = query(collection(db, 'leads'), where('buyerUserId', '==', uid), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapLead(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'leads');
  }
}

export async function listLeadsForAgent(uid: string): Promise<Lead[]> {
  try {
    const q = query(collection(db, 'leads'), where('assignedAgentId', '==', uid), limit(80));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapLead(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'leads');
  }
}

export async function adminListAllLeads(): Promise<Lead[]> {
  try {
    const q = query(collection(db, 'leads'), orderBy('createdAt', 'desc'), limit(120));
    const snap = await getDocs(q);
    return snap.docs.map((d) => mapLead(d.id, d.data()));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'leads');
  }
}

export async function updateLeadRecord(
  id: string,
  updates: Partial<Pick<Lead, 'status' | 'internalNotes' | 'followUpAt' | 'assignedAgentId'>>
): Promise<void> {
  try {
    await updateDoc(
      doc(db, 'leads', id),
      omitUndefined({
        ...updates,
        updatedAt: serverTimestamp(),
      } as Record<string, unknown>)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `leads/${id}`);
  }
}

// ================================
// COMMUNITY
// ================================
export async function listCommunityPosts(): Promise<CommunityPost[]> {
  try {
    const q = query(
      collection(db, 'communityPosts'),
      where('isRemoved', '==', false),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          authorId: String(data.authorId),
          authorName: String(data.authorName),
          title: data.title ? String(data.title) : undefined,
          content: String(data.content),
          imageUrl: data.imageUrl ? String(data.imageUrl) : undefined,
          likesCount: Number(data.likesCount || 0),
          isRemoved: Boolean(data.isRemoved),
          isSampleData: Boolean(data.isSampleData),
          createdAt: toIso(data.createdAt),
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'communityPosts');
  }
}

export async function createCommunityPost(
  input: Omit<CommunityPost, 'id' | 'likesCount' | 'isRemoved' | 'createdAt'>
): Promise<CommunityPost> {
  const id = makeId('post');
  try {
    await setDoc(
      doc(db, 'communityPosts', id),
      omitUndefined({
        authorId: input.authorId,
        authorName: input.authorName.slice(0, 120),
        title: input.title?.trim().slice(0, 160),
        content: input.content.trim().slice(0, 3000),
        imageUrl: input.imageUrl?.trim().slice(0, 600),
        likesCount: 0,
        isRemoved: false,
        isSampleData: Boolean(input.isSampleData),
        createdAt: serverTimestamp(),
      })
    );
    return {
      ...input,
      id,
      likesCount: 0,
      isRemoved: false,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `communityPosts/${id}`);
  }
}

export async function toggleCommunityLike(
  postId: string,
  currentLikes: number,
  delta: 1 | -1
): Promise<void> {
  try {
    await updateDoc(doc(db, 'communityPosts', postId), {
      likesCount: Math.max(0, currentLikes + delta),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `communityPosts/${postId}`);
  }
}

export async function listCommunityComments(postId: string): Promise<CommunityComment[]> {
  try {
    const q = query(
      collection(db, 'communityComments'),
      where('postId', '==', postId),
      where('isRemoved', '==', false),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        postId: String(data.postId),
        userId: String(data.userId),
        authorName: String(data.authorName),
        body: String(data.body),
        isRemoved: Boolean(data.isRemoved),
        createdAt: toIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'communityComments');
  }
}

export async function createCommunityComment(
  input: Omit<CommunityComment, 'id' | 'isRemoved' | 'createdAt'>
): Promise<CommunityComment> {
  const id = makeId('cc');
  try {
    await setDoc(doc(db, 'communityComments', id), {
      postId: input.postId,
      userId: input.userId,
      authorName: input.authorName.slice(0, 120),
      body: input.body.trim().slice(0, 1000),
      isRemoved: false,
      createdAt: serverTimestamp(),
    });
    return { ...input, id, isRemoved: false, createdAt: new Date().toISOString() };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `communityComments/${id}`);
  }
}

export async function reportCommunityPost(
  postId: string,
  reporterId: string,
  reason: string
): Promise<void> {
  const id = makeId('rep');
  try {
    await setDoc(doc(db, 'communityReports', id), {
      postId,
      reporterId,
      reason: reason.trim().slice(0, 500),
      status: 'open',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `communityReports/${id}`);
  }
}

export async function adminListCommunityReports(): Promise<CommunityReport[]> {
  try {
    const snap = await getDocs(query(collection(db, 'communityReports'), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        postId: String(data.postId),
        reporterId: String(data.reporterId),
        reason: String(data.reason),
        status: data.status,
        createdAt: toIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'communityReports');
  }
}

export async function adminModerateCommunityPost(postId: string, isRemoved: boolean): Promise<void> {
  try {
    await updateDoc(doc(db, 'communityPosts', postId), { isRemoved });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `communityPosts/${postId}`);
  }
}

export async function adminResolveReport(
  reportId: string,
  status: 'resolved' | 'dismissed'
): Promise<void> {
  try {
    await updateDoc(doc(db, 'communityReports', reportId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `communityReports/${reportId}`);
  }
}

// ================================
// DIRECT MESSAGES & NOTIFICATIONS
// ================================
export async function listUserMessages(uid: string): Promise<DirectMessage[]> {
  try {
    const [sentSnap, recSnap] = await Promise.all([
      getDocs(query(collection(db, 'messages'), where('senderId', '==', uid), limit(60))),
      getDocs(query(collection(db, 'messages'), where('recipientId', '==', uid), limit(60))),
    ]);

    const map = new Map<string, DirectMessage>();
    for (const d of [...sentSnap.docs, ...recSnap.docs]) {
      const data = d.data();
      map.set(d.id, {
        id: d.id,
        senderId: String(data.senderId),
        recipientId: String(data.recipientId),
        senderName: String(data.senderName),
        propertyId: data.propertyId ? String(data.propertyId) : undefined,
        body: String(data.body),
        isRead: Boolean(data.isRead),
        createdAt: toIso(data.createdAt),
      });
    }
    return Array.from(map.values()).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'messages');
  }
}

export async function sendDirectMessage(
  input: Omit<DirectMessage, 'id' | 'isRead' | 'createdAt'>
): Promise<DirectMessage> {
  const id = makeId('msg');
  try {
    await setDoc(
      doc(db, 'messages', id),
      omitUndefined({
        senderId: input.senderId,
        recipientId: input.recipientId,
        senderName: input.senderName.slice(0, 120),
        propertyId: input.propertyId,
        body: input.body.trim().slice(0, 2000),
        isRead: false,
        createdAt: serverTimestamp(),
      })
    );
    return {
      ...input,
      id,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `messages/${id}`);
  }
}

export async function listUserNotifications(uid: string): Promise<AppNotification[]> {
  try {
    const q = query(collection(db, 'notifications'), where('userId', '==', uid), limit(40));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          userId: String(data.userId),
          title: String(data.title),
          message: String(data.message),
          linkUrl: data.linkUrl ? String(data.linkUrl) : undefined,
          isRead: Boolean(data.isRead),
          createdAt: toIso(data.createdAt),
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'notifications');
  }
}

export async function createNotification(
  input: Omit<AppNotification, 'id' | 'isRead' | 'createdAt'>
): Promise<void> {
  const id = makeId('notif');
  try {
    await setDoc(
      doc(db, 'notifications', id),
      omitUndefined({
        userId: input.userId,
        title: input.title.slice(0, 140),
        message: input.message.slice(0, 400),
        linkUrl: input.linkUrl?.slice(0, 200),
        isRead: false,
        createdAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `notifications/${id}`);
  }
}

export async function markNotificationRead(id: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'notifications', id), { isRead: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${id}`);
  }
}

// ================================
// PLATFORM SETTINGS & AUDIT LOGS
// ================================
export async function fetchPlatformSettings(): Promise<PlatformSetting | null> {
  try {
    const snap = await getDoc(doc(db, 'platformSettings', 'site_config'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      contactEmail: String(data.contactEmail || ''),
      contactPhone: String(data.contactPhone || ''),
      officeAddress: String(data.officeAddress || ''),
      facebookUrl: data.facebookUrl ? String(data.facebookUrl) : undefined,
      youtubeUrl: data.youtubeUrl ? String(data.youtubeUrl) : undefined,
      aiPersonaNote: data.aiPersonaNote ? String(data.aiPersonaNote) : undefined,
      monetizationEnabled: Boolean(data.monetizationEnabled),
      updatedAt: toIso(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'platformSettings/site_config');
  }
}

export async function savePlatformSettings(setting: Omit<PlatformSetting, 'updatedAt'>): Promise<void> {
  try {
    await setDoc(
      doc(db, 'platformSettings', 'site_config'),
      omitUndefined({
        ...setting,
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'platformSettings/site_config');
  }
}

export async function createAuditLog(
  input: Omit<AuditLog, 'id' | 'createdAt'>
): Promise<void> {
  const id = makeId('audit');
  try {
    await setDoc(doc(db, 'auditLogs', id), {
      actorId: input.actorId,
      action: input.action.slice(0, 100),
      targetCollection: input.targetCollection.slice(0, 80),
      targetId: input.targetId.slice(0, 128),
      summary: input.summary.slice(0, 400),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `auditLogs/${id}`);
  }
}

export async function adminListAuditLogs(): Promise<AuditLog[]> {
  try {
    const q = query(collection(db, 'auditLogs'), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        actorId: String(data.actorId),
        action: String(data.action),
        targetCollection: String(data.targetCollection),
        targetId: String(data.targetId),
        summary: String(data.summary),
        createdAt: toIso(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'auditLogs');
  }
}
