import { useEffect, useMemo, useState } from 'react';
import {
  Building2,
  Heart,
  Inbox,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  Shield,
  Users,
  Download,
  CheckCircle2,
  XCircle,
  Star,
  Trash2,
  Edit3,
  Bell,
  Settings,
  Flag,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { logOutUser } from '../lib/firebase';
import {
  adminListAllLeads,
  adminListAllProperties,
  adminListAllUsers,
  adminListAuditLogs,
  adminListCommunityReports,
  adminModerateCommunityPost,
  adminResolveReport,
  adminUpdateUser,
  createAuditLog,
  createNotification,
  createPropertyListing,
  deletePropertyListing,
  listLeadsForAgent,
  listLeadsForBuyer,
  listOwnerProperties,
  listUserMessages,
  savePlatformSettings,
  sendDirectMessage,
  updateLeadRecord,
  updatePropertyListing,
  updateUserProfile,
  upsertAgentProfile,
} from '../lib/firestoreService';
import {
  PROPERTY_CATEGORIES,
  type AuditLog,
  type CommunityReport,
  type DirectMessage,
  type Lead,
  type LeadStatus,
  type ListingType,
  type Property,
  type UserAccount,
  type UserRole,
} from '../types';
import { PropertyCard } from '../components/PropertyCard';

type DashTab =
  | 'overview'
  | 'favorites'
  | 'inquiries'
  | 'messages'
  | 'agent_listings'
  | 'agent_leads'
  | 'agent_profile'
  | 'admin_listings'
  | 'admin_users'
  | 'admin_moderation'
  | 'admin_settings';

function escapeCsvCell(value: unknown): string {
  const s = String(value ?? '').replace(/"/g, '""');
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${safe}"`;
}

export function DashboardPage() {
  const {
    firebaseUser,
    account,
    pendingOnboarding,
    navigate,
    properties,
    favoriteIds,
    recentlyViewedIds,
    notifications,
    dismissNotification,
    platformSettings,
    agentProfiles,
    refreshAccount,
    refreshPublicData,
  } = useApp();

  const isAgentOrAdmin =
    account?.role === 'agent' || account?.role === 'developer' || account?.role === 'super_admin';
  const isAdmin = account?.role === 'super_admin';

  const [tab, setTab] = useState<DashTab>('overview');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  // Buyer & Profile
  const [profileName, setProfileName] = useState(account?.fullName || '');
  const [profileMobile, setProfileMobile] = useState(account?.mobile || '');
  const [buyerLeads, setBuyerLeads] = useState<Lead[]>([]);

  // Agent Studio
  const [myListings, setMyListings] = useState<Property[]>([]);
  const [agentLeads, setAgentLeads] = useState<Lead[]>([]);
  const [leadFilter, setLeadFilter] = useState('');
  const [showPropForm, setShowPropForm] = useState(false);
  const [editingPropId, setEditingPropId] = useState<string | null>(null);

  // Property Form Fields
  const [pTitle, setPTitle] = useState('');
  const [pDesc, setPDesc] = useState('');
  const [pCat, setPCat] = useState<string>(PROPERTY_CATEGORIES[0]);
  const [pType, setPType] = useState<ListingType>('for_sale');
  const [pPrice, setPPrice] = useState('4500000');
  const [pAddress, setPAddress] = useState('');
  const [pCity, setPCity] = useState('');
  const [pProvince, setPProvince] = useState('Laguna');
  const [pBeds, setPBeds] = useState('3');
  const [pBaths, setPBaths] = useState('2');
  const [pPark, setPPark] = useState('1');
  const [pFloor, setPFloor] = useState('120');
  const [pLot, setPLot] = useState('150');
  const [pAmenities, setPAmenities] = useState('Gated Community, 24/7 Security, Carport');
  const [pCover, setPCover] = useState('/src/assets/images/property_modern_house_1797018169439.jpg');
  const [pVideo, setPVideo] = useState('');
  const [pTour, setPTour] = useState('');
  const [savingProp, setSavingProp] = useState(false);

  // Agent public profile
  const myAgentProfile = agentProfiles.find((a) => a.uid === firebaseUser?.uid);
  const [apDisplayName, setApDisplayName] = useState(myAgentProfile?.displayName || account?.fullName || '');
  const [apBrokerage, setApBrokerage] = useState(myAgentProfile?.brokerageName || '');
  const [apLicense, setApLicense] = useState(myAgentProfile?.licenseNumber || '');
  const [apBio, setApBio] = useState(myAgentProfile?.bio || '');

  // Messaging
  const [messages, setMessages] = useState<DirectMessage[]>([]);
  const [selectedPeerId, setSelectedPeerId] = useState('');
  const [dmInput, setDmInput] = useState('');

  // Admin
  const [adminProperties, setAdminProperties] = useState<Property[]>([]);
  const [adminUsers, setAdminUsers] = useState<UserAccount[]>([]);
  const [adminReports, setAdminReports] = useState<CommunityReport[]>([]);
  const [adminLogs, setAdminLogs] = useState<AuditLog[]>([]);
  const [setEmail, setSetEmail] = useState(platformSettings.contactEmail);
  const [setPhone, setSetPhone] = useState(platformSettings.contactPhone);
  const [setAddr, setSetAddr] = useState(platformSettings.officeAddress);
  const [setAiNote, setSetAiNote] = useState(platformSettings.aiPersonaNote || '');
  const [setMonetization, setSetMonetization] = useState(platformSettings.monetizationEnabled);

  useEffect(() => {
    if (account) {
      setProfileName(account.fullName);
      setProfileMobile(account.mobile || '');
    }
  }, [account]);

  useEffect(() => {
    if (!firebaseUser || !account) return;

    listLeadsForBuyer(firebaseUser.uid)
      .then(setBuyerLeads)
      .catch(() => {});
    listUserMessages(firebaseUser.uid)
      .then(setMessages)
      .catch(() => {});

    if (isAgentOrAdmin) {
      listOwnerProperties(firebaseUser.uid)
        .then(setMyListings)
        .catch(() => {});
      listLeadsForAgent(firebaseUser.uid)
        .then(setAgentLeads)
        .catch(() => {});
    }

    if (isAdmin) {
      adminListAllProperties()
        .then(setAdminProperties)
        .catch(() => {});
      adminListAllUsers()
        .then(setAdminUsers)
        .catch(() => {});
      adminListCommunityReports()
        .then(setAdminReports)
        .catch(() => {});
      adminListAuditLogs()
        .then(setAdminLogs)
        .catch(() => {});
      adminListAllLeads()
        .then((all) => setAgentLeads((prev) => (prev.length ? prev : all)))
        .catch(() => {});
    }
  }, [firebaseUser, account, isAgentOrAdmin, isAdmin]);

  const favoriteProperties = useMemo(
    () => properties.filter((p) => favoriteIds.includes(p.id)),
    [properties, favoriteIds]
  );

  const recentProperties = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => properties.find((p) => p.id === id))
        .filter((p): p is Property => Boolean(p)),
    [properties, recentlyViewedIds]
  );

  const conversationPeers = useMemo(() => {
    if (!firebaseUser) return [];
    const ids = new Set<string>();
    messages.forEach((m) => {
      ids.add(m.senderId === firebaseUser.uid ? m.recipientId : m.senderId);
    });
    return Array.from(ids);
  }, [messages, firebaseUser]);

  if (!firebaseUser) {
    return (
      <div className="min-h-[65vh] bg-[#F5F8FF] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-[#071B45]">Sign In to Access Your Dashboard</h1>
        <p className="text-sm text-slate-600 max-w-md">
          Manage your saved homes, inquiries, direct agent messages, or property listings.
        </p>
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="rounded-lg bg-[#0646B8] px-6 py-3 text-sm font-bold text-white"
        >
          Go to Login
        </button>
      </div>
    );
  }

  if (pendingOnboarding || !account) {
    return (
      <div className="min-h-[65vh] bg-[#F5F8FF] flex flex-col items-center justify-center p-6 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-[#071B45]">Complete Your Account Role Setup</h1>
        <button
          type="button"
          onClick={() => navigate('/login')}
          className="rounded-lg bg-[#0646B8] px-6 py-3 text-sm font-bold text-white"
        >
          Finish Setup
        </button>
      </div>
    );
  }

  async function handleSaveBuyerProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!firebaseUser) return;
    await updateUserProfile(firebaseUser.uid, { fullName: profileName, mobile: profileMobile });
    await refreshAccount();
    setStatusBanner('Profile updated.');
  }

  function startEditProperty(p: Property) {
    setEditingPropId(p.id);
    setPTitle(p.title);
    setPDesc(p.description);
    setPCat(p.category);
    setPType(p.listingType);
    setPPrice(String(p.price));
    setPAddress(p.address);
    setPCity(p.city);
    setPProvince(p.province);
    setPBeds(String(p.bedrooms));
    setPBaths(String(p.bathrooms));
    setPPark(String(p.parkingSpaces));
    setPFloor(String(p.floorAreaSqm));
    setPLot(String(p.lotAreaSqm));
    setPAmenities(p.amenities.join(', '));
    setPCover(p.coverImageUrl);
    setPVideo(p.videoUrl || '');
    setPTour(p.tour3dUrl || '');
    setShowPropForm(true);
  }

  async function handleSaveProperty(e: React.FormEvent) {
    e.preventDefault();
    if (!firebaseUser || !account) return;
    setSavingProp(true);
    try {
      const amenitiesArr = pAmenities
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      if (editingPropId) {
        await updatePropertyListing(editingPropId, {
          title: pTitle,
          description: pDesc,
          category: pCat,
          listingType: pType,
          price: Number(pPrice),
          address: pAddress,
          city: pCity,
          province: pProvince,
          bedrooms: Number(pBeds),
          bathrooms: Number(pBaths),
          parkingSpaces: Number(pPark),
          floorAreaSqm: Number(pFloor),
          lotAreaSqm: Number(pLot),
          amenities: amenitiesArr,
          coverImageUrl: pCover,
          videoUrl: pVideo || undefined,
          tour3dUrl: pTour || undefined,
        });
        setStatusBanner('Listing updated.');
      } else {
        await createPropertyListing({
          ownerId: firebaseUser.uid,
          ownerName: account.fullName,
          title: pTitle,
          description: pDesc,
          category: pCat,
          listingType: pType,
          price: Number(pPrice),
          address: pAddress,
          city: pCity,
          province: pProvince,
          bedrooms: Number(pBeds),
          bathrooms: Number(pBaths),
          parkingSpaces: Number(pPark),
          floorAreaSqm: Number(pFloor),
          lotAreaSqm: Number(pLot),
          amenities: amenitiesArr,
          coverImageUrl: pCover,
          videoUrl: pVideo || undefined,
          tour3dUrl: pTour || undefined,
          status: isAdmin ? 'published' : 'pending_approval',
          isFeatured: false,
          isSampleData: false,
        });
        setStatusBanner(
          isAdmin
            ? 'Listing published live.'
            : 'Listing submitted for admin approval.'
        );
      }
      setShowPropForm(false);
      setEditingPropId(null);
      const updated = await listOwnerProperties(firebaseUser.uid);
      setMyListings(updated);
      await refreshPublicData();
    } finally {
      setSavingProp(false);
    }
  }

  async function handleDeleteProperty(id: string) {
    await deletePropertyListing(id);
    setMyListings((prev) => prev.filter((p) => p.id !== id));
    setAdminProperties((prev) => prev.filter((p) => p.id !== id));
    await refreshPublicData();
  }

  async function handleSaveAgentProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!firebaseUser || !account) return;
    await upsertAgentProfile(firebaseUser.uid, {
      displayName: apDisplayName,
      brokerageName: apBrokerage,
      licenseNumber: apLicense,
      bio: apBio,
      roleType: account.role === 'developer' ? 'developer' : 'agent',
    });
    await refreshPublicData();
    setStatusBanner('Advisor public profile saved.');
  }

  async function handleUpdateLead(leadId: string, status: LeadStatus, notes?: string) {
    await updateLeadRecord(leadId, { status, internalNotes: notes });
    setAgentLeads((prev) =>
      prev.map((l) => (l.id === leadId ? { ...l, status, internalNotes: notes ?? l.internalNotes } : l))
    );
    setStatusBanner('Lead CRM updated.');
  }

  function downloadLeadsCsv() {
    const headers = ['Full Name', 'Email', 'Mobile', 'Property', 'Location', 'Budget', 'Status', 'Notes', 'Created'];
    const rows = agentLeads.map((l) =>
      [
        l.fullName,
        l.email,
        l.mobile,
        l.propertyTitle || 'General Inquiry',
        l.preferredLocation || '',
        l.budgetRange || '',
        l.status,
        l.internalNotes || '',
        l.createdAt,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `repc-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleSendDm(e: React.FormEvent) {
    e.preventDefault();
    if (!firebaseUser || !account || !selectedPeerId || !dmInput.trim()) return;
    const sent = await sendDirectMessage({
      senderId: firebaseUser.uid,
      recipientId: selectedPeerId,
      senderName: account.fullName,
      body: dmInput.trim(),
    });
    setMessages((prev) => [...prev, sent]);
    setDmInput('');
  }

  // ADMIN HANDLERS
  async function handleAdminListingAction(prop: Property, updates: Partial<Property>, logSummary: string) {
    if (!firebaseUser || !isAdmin) return;
    await updatePropertyListing(prop.id, updates);
    await createAuditLog({
      actorId: firebaseUser.uid,
      action: 'listing_moderation',
      targetCollection: 'properties',
      targetId: prop.id,
      summary: logSummary,
    });
    if (updates.status && prop.ownerId && !prop.ownerId.startsWith('sample-')) {
      await createNotification({
        userId: prop.ownerId,
        title: `Listing ${updates.status.replace('_', ' ')}`,
        message: `Your listing "${prop.title}" status is now ${updates.status}.`,
        linkUrl: '/dashboard',
      }).catch(() => {});
    }
    setAdminProperties((prev) => prev.map((p) => (p.id === prop.id ? { ...p, ...updates } : p)));
    await refreshPublicData();
    setStatusBanner(logSummary);
  }

  async function handleAdminUserRole(u: UserAccount, role: UserRole) {
    if (!firebaseUser || !isAdmin) return;
    await adminUpdateUser(u.uid, { role });
    await createAuditLog({
      actorId: firebaseUser.uid,
      action: 'user_role_change',
      targetCollection: 'users',
      targetId: u.uid,
      summary: `Changed ${u.email} role to ${role}`,
    });
    setAdminUsers((prev) => prev.map((x) => (x.uid === u.uid ? { ...x, role } : x)));
  }

  async function handleAdminSuspend(u: UserAccount) {
    if (!firebaseUser || !isAdmin) return;
    const next = !u.isSuspended;
    await adminUpdateUser(u.uid, { isSuspended: next });
    await createAuditLog({
      actorId: firebaseUser.uid,
      action: next ? 'user_suspended' : 'user_unsuspended',
      targetCollection: 'users',
      targetId: u.uid,
      summary: `${next ? 'Suspended' : 'Restored'} user ${u.email}`,
    });
    setAdminUsers((prev) => prev.map((x) => (x.uid === u.uid ? { ...x, isSuspended: next } : x)));
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!firebaseUser || !isAdmin) return;
    await savePlatformSettings({
      contactEmail: setEmail,
      contactPhone: setPhone,
      officeAddress: setAddr,
      aiPersonaNote: setAiNote,
      monetizationEnabled: setMonetization,
    });
    await createAuditLog({
      actorId: firebaseUser.uid,
      action: 'platform_settings_updated',
      targetCollection: 'platformSettings',
      targetId: 'site_config',
      summary: 'Updated global contact & platform configuration',
    });
    await refreshPublicData();
    setStatusBanner('Platform settings saved.');
  }

  const navButtons: {
    id: DashTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    show: boolean;
  }[] = [
    { id: 'overview', label: 'Overview & Profile', icon: LayoutDashboard, show: true },
    { id: 'favorites', label: 'Saved Properties', icon: Heart, show: true },
    { id: 'inquiries', label: 'My Inquiries', icon: Inbox, show: true },
    { id: 'messages', label: 'Direct Messages', icon: MessageSquare, show: true },
    { id: 'agent_listings', label: 'My Listings', icon: Building2, show: isAgentOrAdmin },
    { id: 'agent_leads', label: 'Lead CRM', icon: Users, show: isAgentOrAdmin },
    { id: 'agent_profile', label: 'Advisor Bio', icon: Edit3, show: isAgentOrAdmin },
    { id: 'admin_listings', label: 'Listing Approvals', icon: Shield, show: isAdmin },
    { id: 'admin_users', label: 'User Management', icon: Users, show: isAdmin },
    { id: 'admin_moderation', label: 'Moderation & Logs', icon: Flag, show: isAdmin },
    { id: 'admin_settings', label: 'Platform Settings', icon: Settings, show: isAdmin },
  ];

  const activeLeadsFiltered = agentLeads.filter((l) => {
    if (!leadFilter.trim()) return true;
    const q = leadFilter.toLowerCase();
    return `${l.fullName} ${l.email} ${l.propertyTitle || ''} ${l.status}`.toLowerCase().includes(q);
  });

  return (
    <div className="min-h-screen bg-[#F5F8FF] pb-24 md:pb-12">
      <div className="bg-[#071B45] text-white py-8">
        <div className="mx-auto max-w-7xl px-4 lg:px-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-300">
              Role: {account.role.replace('_', ' ')}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold">Welcome, {account.fullName}</h1>
          </div>
          <button
            type="button"
            onClick={() => logOutUser().then(() => navigate('/'))}
            className="inline-flex items-center gap-2 rounded-lg border border-blue-400/40 px-4 py-2 text-xs font-bold text-white hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 lg:px-6 grid gap-6 lg:grid-cols-12 items-start">
        <aside className="lg:col-span-3 rounded-2xl bg-white border border-slate-200 p-3 space-y-1">
          {navButtons
            .filter((b) => b.show)
            .map((btn) => {
              const Icon = btn.icon;
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => {
                    setTab(btn.id);
                    setStatusBanner(null);
                  }}
                  className={`w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition-colors ${
                    tab === btn.id
                      ? 'bg-[#0646B8] text-white'
                      : 'text-[#071B45] hover:bg-[#F5F8FF]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{btn.label}</span>
                </button>
              );
            })}
        </aside>

        <main className="lg:col-span-9 space-y-6">
          {statusBanner && (
            <div className="rounded-xl bg-blue-50 border border-blue-200 px-4 py-3 text-xs font-bold text-[#0646B8]">
              {statusBanner}
            </div>
          )}

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-3 tabular-nums">
                <div className="rounded-xl bg-white border border-slate-200 p-5">
                  <p className="text-xs font-semibold text-slate-500">Saved Favorites</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-[#071B45]">{favoriteIds.length}</p>
                </div>
                <div className="rounded-xl bg-white border border-slate-200 p-5">
                  <p className="text-xs font-semibold text-slate-500">My Inquiries</p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-[#071B45]">{buyerLeads.length}</p>
                </div>
                <div className="rounded-xl bg-white border border-slate-200 p-5">
                  <p className="text-xs font-semibold text-slate-500">
                    {isAgentOrAdmin ? 'Active Leads' : 'Recently Viewed'}
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-[#071B45]">
                    {isAgentOrAdmin ? agentLeads.length : recentProperties.length}
                  </p>
                </div>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <form
                  onSubmit={handleSaveBuyerProfile}
                  className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4"
                >
                  <h2 className="text-base font-extrabold text-[#071B45]">Account Profile</h2>
                  <div>
                    <label className="block text-xs font-bold text-[#071B45] mb-1">Full Name</label>
                    <input
                      required
                      minLength={2}
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#071B45] mb-1">Mobile Number</label>
                    <input
                      value={profileMobile}
                      onChange={(e) => setProfileMobile(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-lg bg-[#0646B8] px-4 py-2 text-xs font-bold text-white"
                  >
                    Save Profile
                  </button>
                </form>

                <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3">
                  <h2 className="flex items-center gap-2 text-base font-extrabold text-[#071B45]">
                    <Bell className="h-4 w-4 text-[#0646B8]" /> Notifications
                  </h2>
                  {notifications.length === 0 ? (
                    <p className="text-xs text-slate-500">No notifications yet.</p>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`rounded-lg border p-3 text-xs flex items-start justify-between gap-2 ${
                            n.isRead ? 'border-slate-100 bg-slate-50' : 'border-blue-200 bg-[#F5F8FF]'
                          }`}
                        >
                          <div>
                            <p className="font-bold text-[#071B45]">{n.title}</p>
                            <p className="text-slate-600">{n.message}</p>
                          </div>
                          {!n.isRead && (
                            <button
                              type="button"
                              onClick={() => dismissNotification(n.id)}
                              className="text-[11px] font-bold text-[#0646B8] shrink-0"
                            >
                              Mark read
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {recentProperties.length > 0 && (
                <div>
                  <h2 className="text-base font-extrabold text-[#071B45] mb-3">Recently Viewed Properties</h2>
                  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {recentProperties.slice(0, 3).map((p) => (
                      <PropertyCard key={p.id} property={p} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* FAVORITES */}
          {tab === 'favorites' && (
            <div className="space-y-4">
              <h2 className="text-lg font-extrabold text-[#071B45]">Saved Favorite Properties</h2>
              {favoriteProperties.length === 0 ? (
                <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center text-xs text-slate-600">
                  No saved properties yet. Click the heart button on any listing to save it here.
                </div>
              ) : (
                <div className="grid gap-5 sm:grid-cols-2">
                  {favoriteProperties.map((p) => (
                    <PropertyCard key={p.id} property={p} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* BUYER INQUIRIES */}
          {tab === 'inquiries' && (
            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-[#071B45]">My Submitted Inquiries</h2>
              {buyerLeads.length === 0 ? (
                <p className="text-xs text-slate-500">You have not submitted any property inquiries yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {buyerLeads.map((l) => (
                    <div key={l.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <p className="font-bold text-[#071B45]">{l.propertyTitle || 'General Consultation'}</p>
                        <p className="text-slate-500">{l.message}</p>
                      </div>
                      <span className="rounded-lg bg-[#F5F8FF] px-3 py-1 font-bold uppercase text-[#0646B8]">
                        {l.status.replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* DIRECT MESSAGES */}
          {tab === 'messages' && (
            <div className="grid gap-4 md:grid-cols-12 rounded-2xl bg-white border border-slate-200 overflow-hidden min-h-[420px]">
              <div className="md:col-span-4 border-r border-slate-200 p-4 space-y-2">
                <h2 className="text-sm font-extrabold text-[#071B45] mb-2">Conversations</h2>
                {conversationPeers.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No direct messages yet. Message a verified listing agent from any property detail page.
                  </p>
                ) : (
                  conversationPeers.map((peerId) => {
                    const last = [...messages]
                      .reverse()
                      .find((m) => m.senderId === peerId || m.recipientId === peerId);
                    return (
                      <button
                        key={peerId}
                        type="button"
                        onClick={() => setSelectedPeerId(peerId)}
                        className={`w-full text-left rounded-lg p-3 text-xs border ${
                          selectedPeerId === peerId
                            ? 'border-[#0646B8] bg-[#F5F8FF]'
                            : 'border-slate-100 hover:bg-slate-50'
                        }`}
                      >
                        <p className="font-bold text-[#071B45] truncate">
                          {last?.senderId === peerId ? last.senderName : `Advisor ${peerId.slice(0, 6)}`}
                        </p>
                        <p className="text-slate-500 truncate">{last?.body}</p>
                      </button>
                    );
                  })
                )}
              </div>

              <div className="md:col-span-8 flex flex-col justify-between p-4 bg-[#F5F8FF]/50">
                <div className="space-y-2 overflow-y-auto max-h-80">
                  {selectedPeerId ? (
                    messages
                      .filter(
                        (m) => m.senderId === selectedPeerId || m.recipientId === selectedPeerId
                      )
                      .map((m) => (
                        <div
                          key={m.id}
                          className={`max-w-[80%] rounded-xl px-3.5 py-2 text-xs ${
                            m.senderId === firebaseUser.uid
                              ? 'ml-auto bg-[#0646B8] text-white'
                              : 'bg-white border border-slate-200 text-[#071B45]'
                          }`}
                        >
                          <p className="font-bold opacity-80">{m.senderName}</p>
                          <p>{m.body}</p>
                        </div>
                      ))
                  ) : (
                    <p className="text-xs text-slate-500">Select a conversation on the left to reply.</p>
                  )}
                </div>

                {selectedPeerId && (
                  <form onSubmit={handleSendDm} className="mt-3 flex gap-2">
                    <input
                      value={dmInput}
                      onChange={(e) => setDmInput(e.target.value)}
                      placeholder="Write a reply..."
                      className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                    />
                    <button
                      type="submit"
                      className="rounded-lg bg-[#0646B8] px-4 py-2 text-xs font-bold text-white"
                    >
                      Send
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* AGENT LISTINGS CRUD */}
          {tab === 'agent_listings' && isAgentOrAdmin && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-[#071B45]">My Property Listings</h2>
                <button
                  type="button"
                  onClick={() => {
                    setEditingPropId(null);
                    setShowPropForm(!showPropForm);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0646B8] px-4 py-2 text-xs font-bold text-white"
                >
                  <Plus className="h-4 w-4" /> Create Property Listing
                </button>
              </div>

              {showPropForm && (
                <form
                  onSubmit={handleSaveProperty}
                  className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4"
                >
                  <h3 className="text-base font-extrabold text-[#071B45]">
                    {editingPropId ? 'Edit Property Listing' : 'New Property Listing'}
                  </h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      required
                      minLength={4}
                      value={pTitle}
                      onChange={(e) => setPTitle(e.target.value)}
                      placeholder="Property Title"
                      className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
                    />
                    <select
                      value={pCat}
                      onChange={(e) => setPCat(e.target.value)}
                      className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
                    >
                      {PROPERTY_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <select
                      value={pType}
                      onChange={(e) => setPType(e.target.value as ListingType)}
                      className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
                    >
                      <option value="for_sale">For Sale</option>
                      <option value="for_rent">For Rent</option>
                    </select>
                    <input
                      type="number"
                      required
                      min={0}
                      value={pPrice}
                      onChange={(e) => setPPrice(e.target.value)}
                      placeholder="Price (PHP)"
                      className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
                    />
                    <input
                      required
                      minLength={4}
                      value={pAddress}
                      onChange={(e) => setPAddress(e.target.value)}
                      placeholder="Street / Subdivision Address"
                      className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        required
                        minLength={2}
                        value={pCity}
                        onChange={(e) => setPCity(e.target.value)}
                        placeholder="City"
                        className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
                      />
                      <input
                        required
                        minLength={2}
                        value={pProvince}
                        onChange={(e) => setPProvince(e.target.value)}
                        placeholder="Province"
                        className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                    <input
                      type="number"
                      min={0}
                      value={pBeds}
                      onChange={(e) => setPBeds(e.target.value)}
                      placeholder="Beds"
                      className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      value={pBaths}
                      onChange={(e) => setPBaths(e.target.value)}
                      placeholder="Baths"
                      className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      value={pPark}
                      onChange={(e) => setPPark(e.target.value)}
                      placeholder="Parking"
                      className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      value={pFloor}
                      onChange={(e) => setPFloor(e.target.value)}
                      placeholder="Floor sqm"
                      className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      min={0}
                      value={pLot}
                      onChange={(e) => setPLot(e.target.value)}
                      placeholder="Lot sqm"
                      className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs"
                    />
                  </div>

                  <textarea
                    required
                    minLength={10}
                    rows={3}
                    value={pDesc}
                    onChange={(e) => setPDesc(e.target.value)}
                    placeholder="Detailed property description..."
                    className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
                  />

                  <div className="grid gap-3 sm:grid-cols-3">
                    <input
                      value={pCover}
                      onChange={(e) => setPCover(e.target.value)}
                      placeholder="Cover Image URL"
                      className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs"
                    />
                    <input
                      value={pVideo}
                      onChange={(e) => setPVideo(e.target.value)}
                      placeholder="Video URL (Optional)"
                      className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs"
                    />
                    <input
                      value={pTour}
                      onChange={(e) => setPTour(e.target.value)}
                      placeholder="3D Tour URL (Optional)"
                      className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs"
                    />
                  </div>

                  <input
                    value={pAmenities}
                    onChange={(e) => setPAmenities(e.target.value)}
                    placeholder="Comma-separated amenities"
                    className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs"
                  />

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowPropForm(false)}
                      className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingProp}
                      className="rounded-lg bg-[#0646B8] px-5 py-2 text-xs font-bold text-white"
                    >
                      {savingProp ? 'Saving...' : 'Save Listing'}
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {myListings.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl bg-white border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs font-bold uppercase text-[#0646B8]">
                        {p.status.replace('_', ' ')} · {p.category}
                      </p>
                      <h3 className="text-base font-bold text-[#071B45]">{p.title}</h3>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {p.city}, {p.province} · ₱{p.price.toLocaleString('en-PH')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startEditProperty(p)}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-[#071B45]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProperty(p.id)}
                        className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-bold text-[#E51B2A]"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AGENT LEAD CRM */}
          {tab === 'agent_leads' && isAgentOrAdmin && (
            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-extrabold text-[#071B45]">Lead Management CRM</h2>
                <button
                  type="button"
                  onClick={downloadLeadsCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0646B8] px-3.5 py-2 text-xs font-bold text-white"
                >
                  <Download className="h-3.5 w-3.5" /> Export CSV
                </button>
              </div>

              <input
                value={leadFilter}
                onChange={(e) => setLeadFilter(e.target.value)}
                placeholder="Filter leads by name, email, property, or status..."
                className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-xs"
              />

              <div className="space-y-3">
                {activeLeadsFiltered.map((l) => (
                  <div key={l.id} className="rounded-xl border border-slate-200 p-4 space-y-2 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-[#071B45]">{l.fullName}</p>
                        <p className="text-slate-600">
                          {l.email} · {l.mobile} ({l.preferredContactMethod})
                        </p>
                      </div>
                      <select
                        value={l.status}
                        onChange={(e) => handleUpdateLead(l.id, e.target.value as LeadStatus, l.internalNotes)}
                        className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-2.5 py-1.5 font-bold text-[#0646B8]"
                      >
                        <option value="new">New</option>
                        <option value="contacted">Contacted</option>
                        <option value="interested">Interested</option>
                        <option value="viewing_scheduled">Viewing Scheduled</option>
                        <option value="negotiation">Negotiation</option>
                        <option value="closed_won">Closed Won</option>
                        <option value="closed_lost">Closed Lost</option>
                      </select>
                    </div>
                    <p className="text-slate-600">
                      Interest: <span className="font-semibold">{l.propertyTitle || 'General'}</span>
                    </p>
                    {l.message && <p className="text-slate-500">&ldquo;{l.message}&rdquo;</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* AGENT PUBLIC PROFILE */}
          {tab === 'agent_profile' && isAgentOrAdmin && (
            <form
              onSubmit={handleSaveAgentProfile}
              className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4"
            >
              <h2 className="text-lg font-extrabold text-[#071B45]">Public Advisor Profile</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  value={apDisplayName}
                  onChange={(e) => setApDisplayName(e.target.value)}
                  placeholder="Display Name"
                  className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
                />
                <input
                  value={apBrokerage}
                  onChange={(e) => setApBrokerage(e.target.value)}
                  placeholder="Brokerage / Developer Name"
                  className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
                />
              </div>
              <input
                value={apLicense}
                onChange={(e) => setApLicense(e.target.value)}
                placeholder="PRC / DHSUD License Number"
                className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                value={apBio}
                onChange={(e) => setApBio(e.target.value)}
                placeholder="Advisor specialization bio..."
                className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
              />
              <button type="submit" className="rounded-lg bg-[#0646B8] px-5 py-2 text-xs font-bold text-white">
                Save Advisor Profile
              </button>
            </form>
          )}

          {/* ADMIN: LISTING APPROVALS */}
          {tab === 'admin_listings' && isAdmin && (
            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-[#071B45]">Admin Listing Approvals &amp; Featuring</h2>
              <div className="space-y-3">
                {adminProperties.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs font-bold text-[#0646B8] uppercase">
                        {p.status} {p.isFeatured ? '· FEATURED' : ''}
                      </p>
                      <h3 className="text-sm font-bold text-[#071B45]">{p.title}</h3>
                      <p className="text-xs text-slate-500">
                        Owner: {p.ownerName} · ₱{p.price.toLocaleString('en-PH')}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleAdminListingAction(p, { status: 'published' }, `Published ${p.title}`)
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleAdminListingAction(p, { status: 'rejected' }, `Rejected ${p.title}`)
                        }
                        className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleAdminListingAction(
                            p,
                            { isFeatured: !p.isFeatured },
                            `${!p.isFeatured ? 'Featured' : 'Unfeatured'} ${p.title}`
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-[#0646B8] px-3 py-1.5 text-xs font-bold text-[#0646B8]"
                      >
                        <Star className="h-3.5 w-3.5" /> {p.isFeatured ? 'Unfeature' : 'Feature'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProperty(p.id)}
                        className="rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-bold text-[#E51B2A]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ADMIN: USER MANAGEMENT */}
          {tab === 'admin_users' && isAdmin && (
            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-[#071B45]">Platform User Management</h2>
              <div className="space-y-3">
                {adminUsers.map((u) => (
                  <div
                    key={u.uid}
                    className="rounded-xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#071B45]">{u.fullName}</p>
                      <p className="text-slate-500">
                        {u.email} {u.isSuspended && <span className="font-bold text-[#E51B2A]">· SUSPENDED</span>}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={u.role}
                        onChange={(e) => handleAdminUserRole(u, e.target.value as UserRole)}
                        className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-2.5 py-1.5 font-bold"
                      >
                        <option value="buyer">Buyer</option>
                        <option value="agent">Agent</option>
                        <option value="developer">Developer</option>
                        <option value="super_admin">Super Admin</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleAdminSuspend(u)}
                        className="rounded-lg border border-red-200 px-3 py-1.5 font-bold text-[#E51B2A]"
                      >
                        {u.isSuspended ? 'Restore' : 'Suspend'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ADMIN: MODERATION & AUDIT LOGS */}
          {tab === 'admin_moderation' && isAdmin && (
            <div className="space-y-6">
              <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3">
                <h2 className="text-lg font-extrabold text-[#071B45]">Community Reports</h2>
                {adminReports.length === 0 ? (
                  <p className="text-xs text-slate-500">No community reports submitted.</p>
                ) : (
                  adminReports.map((r) => (
                    <div key={r.id} className="rounded-xl border border-slate-200 p-3 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <p className="font-bold text-[#071B45]">Post {r.postId} · {r.status}</p>
                        <p className="text-slate-600">{r.reason}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await adminModerateCommunityPost(r.postId, true);
                            await adminResolveReport(r.id, 'resolved');
                            setAdminReports((prev) =>
                              prev.map((x) => (x.id === r.id ? { ...x, status: 'resolved' } : x))
                            );
                          }}
                          className="rounded-lg bg-[#E51B2A] px-3 py-1.5 font-bold text-white"
                        >
                          Remove Post
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await adminResolveReport(r.id, 'dismissed');
                            setAdminReports((prev) =>
                              prev.map((x) => (x.id === r.id ? { ...x, status: 'dismissed' } : x))
                            );
                          }}
                          className="rounded-lg border border-slate-200 px-3 py-1.5 font-bold text-slate-600"
                        >
                          Dismiss
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-3">
                <h2 className="text-lg font-extrabold text-[#071B45]">Recent Admin Audit Logs</h2>
                {adminLogs.map((log) => (
                  <div key={log.id} className="border-b border-slate-100 pb-2 text-xs">
                    <span className="font-bold text-[#0646B8]">{log.action}</span> · {log.summary}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ADMIN: PLATFORM SETTINGS */}
          {tab === 'admin_settings' && isAdmin && (
            <form
              onSubmit={handleSaveSettings}
              className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4"
            >
              <h2 className="text-lg font-extrabold text-[#071B45]">Global Platform Settings</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  required
                  value={setEmail}
                  onChange={(e) => setSetEmail(e.target.value)}
                  placeholder="Contact Email"
                  className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
                />
                <input
                  required
                  value={setPhone}
                  onChange={(e) => setSetPhone(e.target.value)}
                  placeholder="Contact Phone"
                  className="rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
                />
              </div>
              <input
                required
                value={setAddr}
                onChange={(e) => setSetAddr(e.target.value)}
                placeholder="Office Address"
                className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
              />
              <textarea
                rows={2}
                value={setAiNote}
                onChange={(e) => setSetAiNote(e.target.value)}
                placeholder="AI Agent Platform Guidance"
                className="w-full rounded-lg border border-slate-200 bg-[#F5F8FF] px-3 py-2 text-sm"
              />
              <label className="flex items-center gap-2 text-xs font-semibold text-[#071B45]">
                <input
                  type="checkbox"
                  checked={setMonetization}
                  onChange={(e) => setSetMonetization(e.target.checked)}
                />
                Enable Monetization Readiness Flag (Featured Slots / Future Billing)
              </label>
              <button type="submit" className="rounded-lg bg-[#0646B8] px-5 py-2.5 text-xs font-bold text-white">
                Save Settings
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
