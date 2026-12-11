import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { auth, testFirestoreConnection } from '../lib/firebase';
import {
  createUserAccount,
  fetchPlatformSettings,
  fetchUserAccount,
  listAgentProfiles,
  listCommunityPosts,
  listLiveSessions,
  listPropertyVideos,
  listPublishedProperties,
  listUserFavorites,
  listUserNotifications,
  listVirtualTours,
  markNotificationRead,
  setFavoriteProperty,
} from '../lib/firestoreService';
import {
  DEFAULT_PLATFORM_SETTINGS,
  SAMPLE_AGENT_PROFILES,
  SAMPLE_COMMUNITY_POSTS,
  SAMPLE_LIVE_SESSIONS,
  SAMPLE_PROPERTIES,
  SAMPLE_VIDEOS,
  SAMPLE_VIRTUAL_TOURS,
} from '../data/sampleCatalog';
import type {
  AgentProfile,
  AppNotification,
  CommunityPost,
  LiveSession,
  PlatformSetting,
  Property,
  PropertyVideo,
  UserAccount,
  UserRole,
  VirtualTour,
} from '../types';

export type AppRoute =
  | '/'
  | '/properties'
  | '/property'
  | '/videos'
  | '/3d-tours'
  | '/live-tripping'
  | '/live-selling'
  | '/live'
  | '/community'
  | '/about'
  | '/contact'
  | '/terms'
  | '/privacy'
  | '/login'
  | '/dashboard';

interface AppContextValue {
  route: AppRoute;
  routeParam: string | null;
  navigate: (to: AppRoute, param?: string | null) => void;
  authReady: boolean;
  firebaseUser: FirebaseUser | null;
  account: UserAccount | null;
  pendingOnboarding: boolean;
  completeOnboarding: (role: UserRole, fullName: string, mobile?: string, brokerageName?: string, licenseNumber?: string) => Promise<void>;
  refreshAccount: () => Promise<void>;
  properties: Property[];
  videos: PropertyVideo[];
  tours: VirtualTour[];
  liveSessions: LiveSession[];
  communityPosts: CommunityPost[];
  agentProfiles: AgentProfile[];
  platformSettings: PlatformSetting;
  favoriteIds: string[];
  recentlyViewedIds: string[];
  notifications: AppNotification[];
  loadingData: boolean;
  refreshPublicData: () => Promise<void>;
  toggleFavorite: (propertyId: string) => Promise<void>;
  recordPropertyView: (propertyId: string) => void;
  dismissNotification: (notifId: string) => Promise<void>;
  aiWidgetOpen: boolean;
  setAiWidgetOpen: (open: boolean) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const RECENT_KEY = 'repc_recently_viewed_ids';

function parseBrowserRoute(): { route: AppRoute; param: string | null } {
  const path = window.location.pathname;
  if (path === '/' || path === '') return { route: '/', param: null };
  if (path.startsWith('/properties/')) {
    return { route: '/property', param: decodeURIComponent(path.replace('/properties/', '')) };
  }
  if (path.startsWith('/live/')) {
    return { route: '/live', param: decodeURIComponent(path.replace('/live/', '')) };
  }
  const known: AppRoute[] = [
    '/properties',
    '/videos',
    '/3d-tours',
    '/live-tripping',
    '/live-selling',
    '/community',
    '/about',
    '/contact',
    '/terms',
    '/privacy',
    '/login',
    '/dashboard',
  ];
  for (const r of known) {
    if (path === r || path.startsWith(`${r}/`)) {
      return { route: r, param: path.slice(r.length + 1) || null };
    }
  }
  return { route: '/', param: null };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const initial = typeof window !== 'undefined' ? parseBrowserRoute() : { route: '/' as AppRoute, param: null };
  const [route, setRoute] = useState<AppRoute>(initial.route);
  const [routeParam, setRouteParam] = useState<string | null>(initial.param);

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [account, setAccount] = useState<UserAccount | null>(null);
  const [pendingOnboarding, setPendingOnboarding] = useState(false);

  const [liveProperties, setLiveProperties] = useState<Property[]>([]);
  const [liveVideos, setLiveVideos] = useState<PropertyVideo[]>([]);
  const [liveTours, setLiveTours] = useState<VirtualTour[]>([]);
  const [liveSessionsData, setLiveSessionsData] = useState<LiveSession[]>([]);
  const [livePosts, setLivePosts] = useState<CommunityPost[]>([]);
  const [liveAgents, setLiveAgents] = useState<AgentProfile[]>([]);
  const [platformSettings, setPlatformSettings] = useState<PlatformSetting>(DEFAULT_PLATFORM_SETTINGS);

  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(RECENT_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [aiWidgetOpen, setAiWidgetOpen] = useState(false);

  const navigate = useCallback((to: AppRoute, param: string | null = null) => {
    let url: string = to;
    if (to === '/property' && param) url = `/properties/${encodeURIComponent(param)}`;
    else if (to === '/live' && param) url = `/live/${encodeURIComponent(param)}`;
    else if (param) url = `${to}/${encodeURIComponent(param)}`;

    if (window.location.pathname !== url) {
      window.history.pushState({}, '', url);
    }
    setRoute(to);
    setRouteParam(param);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPop = () => {
      const parsed = parseBrowserRoute();
      setRoute(parsed.route);
      setRouteParam(parsed.param);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const refreshPublicData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [props, vids, trs, lives, posts, agents, settings] = await Promise.all([
        listPublishedProperties().catch(() => [] as Property[]),
        listPropertyVideos().catch(() => [] as PropertyVideo[]),
        listVirtualTours().catch(() => [] as VirtualTour[]),
        listLiveSessions().catch(() => [] as LiveSession[]),
        listCommunityPosts().catch(() => [] as CommunityPost[]),
        listAgentProfiles().catch(() => [] as AgentProfile[]),
        fetchPlatformSettings().catch(() => null),
      ]);
      setLiveProperties(props);
      setLiveVideos(vids);
      setLiveTours(trs);
      setLiveSessionsData(lives);
      setLivePosts(posts);
      setLiveAgents(agents);
      if (settings) setPlatformSettings(settings);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    testFirestoreConnection();
    refreshPublicData();
  }, [refreshPublicData]);

  const loadUserContext = useCallback(async (user: FirebaseUser | null) => {
    if (!user) {
      setAccount(null);
      setPendingOnboarding(false);
      setFavoriteIds([]);
      setNotifications([]);
      return;
    }

    try {
      const existing = await fetchUserAccount(user.uid);
      if (existing) {
        setAccount(existing);
        setPendingOnboarding(false);
        const [favs, notifs] = await Promise.all([
          listUserFavorites(user.uid).catch(() => []),
          listUserNotifications(user.uid).catch(() => []),
        ]);
        setFavoriteIds(favs);
        setNotifications(notifs);
      } else {
        setAccount(null);
        setPendingOnboarding(true);
      }
    } catch {
      setAccount(null);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      await loadUserContext(user);
      setAuthReady(true);
    });
    return unsub;
  }, [loadUserContext]);

  const refreshAccount = useCallback(async () => {
    await loadUserContext(firebaseUser);
  }, [firebaseUser, loadUserContext]);

  const completeOnboarding = useCallback(
    async (
      role: UserRole,
      fullName: string,
      mobile?: string,
      brokerageName?: string,
      licenseNumber?: string
    ) => {
      if (!firebaseUser) return;
      const safeRole: UserRole =
        firebaseUser.email === 'aibiz.creative@gmail.com' && firebaseUser.emailVerified && role === 'super_admin'
          ? 'super_admin'
          : role === 'super_admin'
          ? 'buyer'
          : role;

      const created = await createUserAccount({
        uid: firebaseUser.uid,
        fullName,
        email: firebaseUser.email || '',
        mobile,
        role: safeRole,
        brokerageName,
        licenseNumber,
      });
      setAccount(created);
      setPendingOnboarding(false);
      await refreshPublicData();
    },
    [firebaseUser, refreshPublicData]
  );

  const toggleFavorite = useCallback(
    async (propertyId: string) => {
      if (!firebaseUser) {
        navigate('/login');
        return;
      }
      const isSaved = favoriteIds.includes(propertyId);
      setFavoriteIds((prev) =>
        isSaved ? prev.filter((id) => id !== propertyId) : [...prev, propertyId]
      );
      try {
        await setFavoriteProperty(firebaseUser.uid, propertyId, !isSaved);
      } catch {
        setFavoriteIds((prev) =>
          isSaved ? [...prev, propertyId] : prev.filter((id) => id !== propertyId)
        );
      }
    },
    [firebaseUser, favoriteIds, navigate]
  );

  const recordPropertyView = useCallback((propertyId: string) => {
    setRecentlyViewedIds((prev) => {
      const next = [propertyId, ...prev.filter((id) => id !== propertyId)].slice(0, 12);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const dismissNotification = useCallback(async (notifId: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, isRead: true } : n)));
    await markNotificationRead(notifId).catch(() => {});
  }, []);

  // Merge live Firestore data with clearly labeled SAMPLE DATA demonstration catalog
  const properties = useMemo(() => {
    const liveIds = new Set(liveProperties.map((p) => p.id));
    return [...liveProperties, ...SAMPLE_PROPERTIES.filter((s) => !liveIds.has(s.id))];
  }, [liveProperties]);

  const videos = useMemo(() => {
    const liveIds = new Set(liveVideos.map((v) => v.id));
    return [...liveVideos, ...SAMPLE_VIDEOS.filter((s) => !liveIds.has(s.id))];
  }, [liveVideos]);

  const tours = useMemo(() => {
    const liveIds = new Set(liveTours.map((t) => t.id));
    return [...liveTours, ...SAMPLE_VIRTUAL_TOURS.filter((s) => !liveIds.has(s.id))];
  }, [liveTours]);

  const liveSessions = useMemo(() => {
    const liveIds = new Set(liveSessionsData.map((l) => l.id));
    return [...liveSessionsData, ...SAMPLE_LIVE_SESSIONS.filter((s) => !liveIds.has(s.id))];
  }, [liveSessionsData]);

  const communityPosts = useMemo(() => {
    const liveIds = new Set(livePosts.map((c) => c.id));
    return [...livePosts, ...SAMPLE_COMMUNITY_POSTS.filter((s) => !liveIds.has(s.id))];
  }, [livePosts]);

  const agentProfiles = useMemo(() => {
    const liveIds = new Set(liveAgents.map((a) => a.uid));
    return [...liveAgents, ...SAMPLE_AGENT_PROFILES.filter((s) => !liveIds.has(s.uid))];
  }, [liveAgents]);

  return (
    <AppContext.Provider
      value={{
        route,
        routeParam,
        navigate,
        authReady,
        firebaseUser,
        account,
        pendingOnboarding,
        completeOnboarding,
        refreshAccount,
        properties,
        videos,
        tours,
        liveSessions,
        communityPosts,
        agentProfiles,
        platformSettings,
        favoriteIds,
        recentlyViewedIds,
        notifications,
        loadingData,
        refreshPublicData,
        toggleFavorite,
        recordPropertyView,
        dismissNotification,
        aiWidgetOpen,
        setAiWidgetOpen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
