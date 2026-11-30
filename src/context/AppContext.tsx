import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithPopup,
  signOut as firebaseSignOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import { FEATURES } from '../config/features';
import { LEGAL_CODES } from '../data/codesData';
import { LEGAL_DOCUMENTS } from '../data/legislationData';
import { COLLECTIVE_AGREEMENTS, COURT_DECISIONS, INTERNATIONAL_INSTRUMENTS } from '../data/collectiveAndIntlData';
import { PRACTICAL_RESOURCES, TOPIC_DOSSIERS } from '../data/topicsAndResourcesData';
import {
  EDITORIAL_CATEGORIES,
  LEGAL_ANALYSES,
  LEGAL_EXPERTS,
  LEGAL_MAGAZINES,
  REAL_NEWS_ARTICLES,
} from '../data/editorialExtrasData';
import { GLOSSARY_ENTRIES, OFFICIAL_SOURCES } from '../data/sources';
import {
  DEFAULT_CMS_PAGES,
  DEFAULT_HR_TOOL_CONFIGS,
  isModuleEnabled,
  resolveHrRatesFromSettings,
} from '../data/cmsDefaults';
import { resolveEditorialMedia, type EditorialMediaMap } from '../lib/editorialMedia';
import { isAuthorizedAdminUser } from '../lib/notificationsUtils';
import type {
  AppNotification,
  BookmarkItem,
  CmsPageRecord,
  CollectiveAgreement,
  CourtDecision,
  EditorialCategory,
  ErrorReportItem,
  ExpertAppointment,
  GlossaryEntry,
  HrRatesOverride,
  HrToolConfigRecord,
  InternationalInstrument,
  LegalAlertItem,
  LegalAnalysis,
  LegalCode,
  LegalDocument,
  LegalExpert,
  LegalMagazine,
  NewsArticle,
  OfficialSource,
  PaymentRecord,
  PracticalResource,
  ReadingTheme,
  SavedSearchItem,
  SubscriptionPlanCode,
  SubscriptionRecord,
  TopicDossier,
  UserCollection,
  UserProfile,
} from '../types/legal';

interface ReadingHistoryItem {
  path: string;
  title: string;
  reference: string;
  visitedAt: string;
}

export interface SubscriptionPlanInfo {
  code: SubscriptionPlanCode;
  name: string;
  tagline: string;
  billingCycle: 'MONTHLY' | 'ANNUAL';
  durationDays: number;
  priceXof: number;
  priceEurCents: number;
  priceEurDisplay: string;
  badge?: string;
  features: string[];
}

export interface PaymentGatewaysStatus {
  stripeConfigured: boolean;
  cinetpayConfigured: boolean;
}

interface AppContextValue {
  user: UserProfile | null;
  hasProAccess: boolean;
  isAdminUser: boolean;
  authLoading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  checkEmailSetupStatus: (
    email: string
  ) => Promise<{ requiresPasswordSetup: boolean; email?: string; suggestedName?: string }>;
  signInWithPassword: (
    email: string,
    password: string
  ) => Promise<{
    ok: boolean;
    requiresPasswordSetup?: boolean;
    email?: string;
    suggestedName?: string;
    error?: string;
  }>;
  registerWithPassword: (payload: {
    name: string;
    email: string;
    password: string;
    organization?: string;
    profileType?: UserProfile['profileType'];
  }) => Promise<{ ok: boolean; error?: string }>;
  setupFirstPassword: (payload: {
    email: string;
    password: string;
    name?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  changePassword: (payload: {
    currentPassword?: string;
    newPassword: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  authFetch: (input: string, init?: RequestInit) => Promise<Response>;
  updateOwnProfile: (payload: {
    name?: string;
    organization?: string;
    phone?: string;
    avatarUrl?: string | null;
    profileType?: UserProfile['profileType'];
  }) => Promise<{ ok: boolean; error?: string }>;
  requestPasswordReset: () => Promise<{ ok: boolean; error?: string }>;
  deleteOwnAccount: () => Promise<{ ok: boolean; error?: string }>;

  // Live PostgreSQL public corpus
  codes: LegalCode[];
  publishedDocuments: LegalDocument[];
  decisions: CourtDecision[];
  agreements: CollectiveAgreement[];
  instruments: InternationalInstrument[];
  topics: TopicDossier[];
  news: NewsArticle[];
  resources: PracticalResource[];
  glossary: GlossaryEntry[];
  sources: OfficialSource[];
  categories: EditorialCategory[];
  experts: LegalExpert[];
  analyses: LegalAnalysis[];
  magazines: LegalMagazine[];
  plans: SubscriptionPlanInfo[];
  paymentGatewaysStatus: PaymentGatewaysStatus;
  siteSettings: Record<string, string>;
  cmsPages: CmsPageRecord[];
  hrTools: HrToolConfigRecord[];
  hrRates: Required<HrRatesOverride>;
  editorialMedia: EditorialMediaMap;
  expertsEnabled: boolean;
  toolsEnabled: boolean;
  subscriptionsEnabled: boolean;
  refreshPublicCorpus: () => Promise<void>;

  // Notifications, appointments, billing
  notifications: AppNotification[];
  unreadNotificationsCount: number;
  mutedNotificationCategories: AppNotification['category'][];
  toggleNotificationCategoryMute: (category: AppNotification['category']) => void;
  refreshNotifications: () => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
  markNotificationUnread: (notificationId: string) => Promise<void>;
  markAllNotificationsRead: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<{ ok: boolean; error?: string }>;
  broadcastNotification: (payload: {
    title: string;
    body: string;
    category: AppNotification['category'];
    linkPath?: string;
  }) => Promise<{ ok: boolean; error?: string }>;

  appointments: ExpertAppointment[];
  createAppointment: (payload: {
    expertId: string;
    requesterName: string;
    requesterEmail: string;
    requesterPhone?: string;
    preferredDate: string;
    subject: string;
    notes?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  cancelAppointment: (id: string) => Promise<void>;

  subscriptions: SubscriptionRecord[];
  payments: PaymentRecord[];
  cancelActiveSubscription: () => Promise<{ ok: boolean; error?: string }>;

  // Official PDF/DOCX export helper (returns subscriptionRequired flag on 401/403)
  downloadOfficialExport: (
    url: string,
    filename: string
  ) => Promise<{ ok: boolean; subscriptionRequired?: boolean; error?: string }>;

  // Reading comfort & global theme
  readingTheme: ReadingTheme;
  setReadingTheme: (theme: ReadingTheme) => void;
  readingFontSize: number;
  setReadingFontSize: (size: number) => void;
  globalDarkMode: boolean;
  toggleGlobalDarkMode: () => void;

  // Offline saved codes/docs
  offlineSavedIds: string[];
  saveForOffline: (id: string, payload: unknown) => boolean;
  removeOfflineItem: (id: string) => void;
  isSavedOffline: (id: string) => boolean;

  // Personal space (synced to Cloud SQL when authenticated, local fallback for guests)
  bookmarks: BookmarkItem[];
  toggleBookmark: (item: Omit<BookmarkItem, 'addedAt'>) => Promise<void>;
  isBookmarked: (id: string) => boolean;
  assignBookmarkCollection: (bookmarkId: string, collectionId?: string) => Promise<void>;

  collections: UserCollection[];
  createCollection: (name: string, description: string) => Promise<void>;
  deleteCollection: (id: string) => Promise<void>;

  savedSearches: SavedSearchItem[];
  saveSearch: (label: string, queryString: string) => Promise<void>;
  removeSavedSearch: (id: string) => Promise<void>;

  alerts: LegalAlertItem[];
  addAlert: (topic: string, frequency: LegalAlertItem['frequency']) => Promise<void>;
  toggleAlertActive: (id: string) => Promise<void>;
  removeAlert: (id: string) => Promise<void>;

  notes: Record<string, string>;
  saveNote: (targetId: string, text: string) => Promise<void>;

  history: ReadingHistoryItem[];
  recordVisit: (item: Omit<ReadingHistoryItem, 'visitedAt'>) => void;

  submitErrorReport: (payload: {
    documentRef: string;
    documentPath: string;
    category: ErrorReportItem['category'];
    description: string;
    reporterEmail?: string;
  }) => Promise<{ ok: boolean; error?: string }>;

  submitContactMessage: (payload: {
    senderName: string;
    senderEmail: string;
    organization?: string;
    subject: string;
    message: string;
  }) => Promise<{ ok: boolean; error?: string }>;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_PREFIX = 'socialeg_guest_v2_';

const DEFAULT_PLANS: SubscriptionPlanInfo[] = [
  {
    code: 'PRO_MONTHLY',
    name: 'Socialeg Pro Mensuel',
    tagline: 'Pour juristes, RH et praticiens en veille permanente.',
    billingCycle: 'MONTHLY',
    durationDays: 31,
    priceXof: 5000,
    priceEurCents: 790,
    priceEurDisplay: '7,90 € / mois',
    features: [
      'Accès illimité aux Analyses & Doctrine d’experts',
      'Téléchargement intégral des Revues & Magazines PDF',
      'Accès complet aux 44 lois, décrets, arrêtés & 106 articles CCI 1977',
      'Accès intégral aux 98 Fiches pratiques et modèles RH',
      'Exports officiels PDF & Word (.docx) de tous les codes et textes',
    ],
  },
  {
    code: 'PRO_ANNUAL',
    name: 'Socialeg Pro Annuel',
    tagline: '2 mois offerts — la formule privilégiée par les cabinets et DRH.',
    billingCycle: 'ANNUAL',
    durationDays: 366,
    priceXof: 48000,
    priceEurCents: 7500,
    priceEurDisplay: '75,00 € / an',
    badge: 'Meilleur rapport qualité-prix',
    features: [
      'Tous les avantages de Socialeg Pro Mensuel pendant 12 mois',
      'Économie de 20 % par rapport au tarif mensuel (soit 4 000 FCFA/mois)',
      'Exports PDF & Word (.docx) illimités pour vos dossiers contentieux',
      'Accès complet aux archives de la Revue Sociale Socialeg',
      'Alertes de veille juridique illimitées et collections thématiques',
    ],
  },
  {
    code: 'ENTERPRISE_ANNUAL',
    name: 'Socialeg Entreprise & Cabinet',
    tagline: 'Pour directions juridiques, cabinets d’avocats et groupes multi-sites.',
    billingCycle: 'ANNUAL',
    durationDays: 366,
    priceXof: 120000,
    priceEurCents: 18500,
    priceEurDisplay: '185,00 € / an',
    badge: 'Organisations & Cabinets',
    features: [
      'Tous les avantages de Socialeg Pro Annuel',
      'Accompagnement prioritaire sur les mises à jour JORCI / CNPS',
      'Exports illimités PDF & Word (.docx) avec références consolidées',
      'Accès prioritaire aux consultations d’experts en droit social',
    ],
  },
];

function readLS<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeLS(key: string, value: unknown): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const firebaseUserRef = useRef<FirebaseUser | null>(null);
  const idTokenRef = useRef<string | null>(null);
  const customTokenRef = useRef<string | null>(null);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Live PostgreSQL corpus (pre-populated with initial corpus for instant first paint, hydrated from Cloud SQL)
  const [codes, setCodes] = useState<LegalCode[]>(LEGAL_CODES);
  const [publishedDocuments, setPublishedDocuments] = useState<LegalDocument[]>(
    LEGAL_DOCUMENTS.filter((d) => d.workflowStatus === 'PUBLIE').map((d, idx) => ({
      ...d,
      isPremium: typeof d.isPremium === 'boolean' ? d.isPremium : idx >= 10,
    }))
  );
  const [decisions, setDecisions] = useState<CourtDecision[]>(COURT_DECISIONS);
  const [agreements, setAgreements] = useState<CollectiveAgreement[]>(COLLECTIVE_AGREEMENTS);
  const [instruments, setInstruments] = useState<InternationalInstrument[]>(INTERNATIONAL_INSTRUMENTS);
  const [topics, setTopics] = useState<TopicDossier[]>(TOPIC_DOSSIERS);
  const [news, setNews] = useState<NewsArticle[]>(REAL_NEWS_ARTICLES);
  const [resources, setResources] = useState<PracticalResource[]>(
    PRACTICAL_RESOURCES.map((r, idx) => ({
      ...r,
      isPremium: typeof r.isPremium === 'boolean' ? r.isPremium : idx >= 20,
    }))
  );
  const [glossary, setGlossary] = useState<GlossaryEntry[]>(GLOSSARY_ENTRIES);
  const [sources, setSources] = useState<OfficialSource[]>(OFFICIAL_SOURCES);
  const [categories, setCategories] = useState<EditorialCategory[]>(EDITORIAL_CATEGORIES);
  const [experts, setExperts] = useState<LegalExpert[]>(LEGAL_EXPERTS);
  const [analyses, setAnalyses] = useState<LegalAnalysis[]>(LEGAL_ANALYSES);
  const [magazines, setMagazines] = useState<LegalMagazine[]>(LEGAL_MAGAZINES);
  const [plans, setPlans] = useState<SubscriptionPlanInfo[]>(DEFAULT_PLANS);
  const [paymentGatewaysStatus, setPaymentGatewaysStatus] = useState<PaymentGatewaysStatus>({
    stripeConfigured: false,
    cinetpayConfigured: false,
  });
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({});
  const [cmsPages, setCmsPages] = useState<CmsPageRecord[]>(DEFAULT_CMS_PAGES);
  const [hrTools, setHrTools] = useState<HrToolConfigRecord[]>(DEFAULT_HR_TOOL_CONFIGS);

  // Notifications, appointments, subscriptions & payments
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [guestReadNotifIds, setGuestReadNotifIds] = useState<string[]>(() =>
    readLS<string[]>('read_notifications', [])
  );
  const [mutedNotificationCategories, setMutedNotificationCategories] = useState<AppNotification['category'][]>(() =>
    readLS<AppNotification['category'][]>('muted_notification_categories', [])
  );
  const knownNotifIdsRef = useRef<Set<string>>(new Set());
  const [appointments, setAppointments] = useState<ExpertAppointment[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);

  // Reading comfort & global theme preferences
  const [readingTheme, setReadingThemeState] = useState<ReadingTheme>(() =>
    readLS<ReadingTheme>('reading_theme', 'light')
  );
  const [readingFontSize, setReadingFontSizeState] = useState<number>(() =>
    readLS<number>('reading_font_size', 16)
  );
  const [globalDarkMode, setGlobalDarkMode] = useState<boolean>(() =>
    readLS<boolean>('global_dark_mode', false)
  );
  const [offlineSavedIds, setOfflineSavedIds] = useState<string[]>(() =>
    readLS<string[]>('offline_saved_ids', [])
  );

  // Personal workspace state
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => readLS<BookmarkItem[]>('bookmarks', []));
  const [collections, setCollections] = useState<UserCollection[]>(() => readLS<UserCollection[]>('collections', []));
  const [savedSearches, setSavedSearches] = useState<SavedSearchItem[]>(() => readLS<SavedSearchItem[]>('saved_searches', []));
  const [alerts, setAlerts] = useState<LegalAlertItem[]>(() => readLS<LegalAlertItem[]>('alerts', []));
  const [notes, setNotes] = useState<Record<string, string>>(() => readLS<Record<string, string>>('notes', {}));
  const [history, setHistory] = useState<ReadingHistoryItem[]>(() => readLS<ReadingHistoryItem[]>('history', []));

  useEffect(() => {
    document.documentElement.dataset.theme = globalDarkMode ? 'dark' : 'light';
    writeLS('global_dark_mode', globalDarkMode);
  }, [globalDarkMode]);

  useEffect(() => {
    document.documentElement.style.setProperty('--reader-font-size', `${readingFontSize}px`);
    writeLS('reading_font_size', readingFontSize);
  }, [readingFontSize]);

  useEffect(() => {
    writeLS('reading_theme', readingTheme);
  }, [readingTheme]);

  const setReadingTheme = useCallback((theme: ReadingTheme) => {
    setReadingThemeState(theme);
  }, []);

  const setReadingFontSize = useCallback((size: number) => {
    const clamped = Math.min(22, Math.max(14, Math.round(size)));
    setReadingFontSizeState(clamped);
  }, []);

  const toggleGlobalDarkMode = useCallback(() => {
    setGlobalDarkMode((prev) => !prev);
  }, []);

  const saveForOffline = useCallback((id: string, payload: unknown): boolean => {
    try {
      localStorage.setItem(`socialeg_offline_item_${id}`, JSON.stringify({ savedAt: new Date().toISOString(), data: payload }));
      setOfflineSavedIds((prev) => {
        const next = prev.includes(id) ? prev : [id, ...prev];
        writeLS('offline_saved_ids', next);
        return next;
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  const removeOfflineItem = useCallback((id: string) => {
    try {
      localStorage.removeItem(`socialeg_offline_item_${id}`);
    } catch {
      // ignore
    }
    setOfflineSavedIds((prev) => {
      const next = prev.filter((item) => item !== id);
      writeLS('offline_saved_ids', next);
      return next;
    });
  }, []);

  const isSavedOffline = useCallback((id: string) => offlineSavedIds.includes(id), [offlineSavedIds]);

  const hasActiveAuth = useCallback(
    () => Boolean(firebaseUserRef.current || customTokenRef.current),
    []
  );

  const getIdToken = useCallback(async (): Promise<string | null> => {
    if (customTokenRef.current) {
      return customTokenRef.current;
    }
    const fbUser = firebaseUserRef.current || auth.currentUser;
    if (!fbUser) {
      idTokenRef.current = null;
      return null;
    }
    try {
      const token = await fbUser.getIdToken();
      idTokenRef.current = token;
      return token;
    } catch {
      idTokenRef.current = null;
      return null;
    }
  }, []);

  const authFetch = useCallback(
    async (input: string, init: RequestInit = {}) => {
      const token = await getIdToken();
      const headers = new Headers(init.headers || {});
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      if (init.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      return fetch(input, { ...init, headers });
    },
    [getIdToken]
  );

  const refreshPublicCorpus = useCallback(async () => {
    try {
      const res = await fetch('/api/v1/bootstrap');
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.codes) && data.codes.length > 0) setCodes(data.codes);
      if (Array.isArray(data.documents)) setPublishedDocuments(data.documents);
      if (Array.isArray(data.decisions)) setDecisions(data.decisions);
      if (Array.isArray(data.agreements)) setAgreements(data.agreements);
      if (Array.isArray(data.instruments)) setInstruments(data.instruments);
      if (Array.isArray(data.topics)) setTopics(data.topics);
      if (Array.isArray(data.news)) setNews(data.news);
      if (Array.isArray(data.resources)) setResources(data.resources);
      if (Array.isArray(data.glossary)) setGlossary(data.glossary);
      if (Array.isArray(data.sources)) setSources(data.sources);
      if (Array.isArray(data.categories)) setCategories(data.categories);
      if (Array.isArray(data.experts)) setExperts(data.experts);
      if (Array.isArray(data.analyses)) setAnalyses(data.analyses);
      if (Array.isArray(data.magazines)) setMagazines(data.magazines);
      if (Array.isArray(data.plans) && data.plans.length > 0) setPlans(data.plans);
      if (Array.isArray(data.cmsPages) && data.cmsPages.length > 0) setCmsPages(data.cmsPages);
      if (Array.isArray(data.hrTools) && data.hrTools.length > 0) setHrTools(data.hrTools);
      if (data.paymentGatewaysStatus) setPaymentGatewaysStatus(data.paymentGatewaysStatus);
      if (data.settings && typeof data.settings === 'object') setSiteSettings(data.settings);
      if (Array.isArray(data.notifications) && !hasActiveAuth()) {
        setNotifications(
          data.notifications.map((n: AppNotification) => ({
            ...n,
            isRead: guestReadNotifIds.includes(n.id),
          }))
        );
      }
    } catch {
      // Keep initial fallback seamlessly if offline
    }
  }, [guestReadNotifIds]);

  const applyAuthenticatedBundle = useCallback((data: any, customToken?: string) => {
    if (customToken) {
      customTokenRef.current = customToken;
    }
    if (data?.profile) {
      setUser(data.profile as UserProfile);
    }
    setAuthError(null);
    if (data?.workspace) {
      setBookmarks(data.workspace.bookmarks || []);
      setCollections(data.workspace.collections || []);
      setAlerts(data.workspace.alerts || []);
      setSavedSearches(data.workspace.savedSearches || []);
      setNotes(data.workspace.notes || {});
    }
    if (Array.isArray(data?.appointments)) setAppointments(data.appointments);
    if (Array.isArray(data?.subscriptions)) setSubscriptions(data.subscriptions);
    if (Array.isArray(data?.payments)) setPayments(data.payments);
    if (Array.isArray(data?.notifications)) setNotifications(data.notifications);
  }, []);

  const clearAuthenticatedState = useCallback(() => {
    setUser(null);
    setAppointments([]);
    setSubscriptions([]);
    setPayments([]);
    setBookmarks(readLS<BookmarkItem[]>('bookmarks', []));
    setCollections(readLS<UserCollection[]>('collections', []));
    setAlerts(readLS<LegalAlertItem[]>('alerts', []));
    setSavedSearches(readLS<SavedSearchItem[]>('saved_searches', []));
    setNotes(readLS<Record<string, string>>('notes', {}));
  }, []);

  const syncAuthenticatedUser = useCallback(
    async (fbUser: FirebaseUser, forceRefresh = false) => {
      try {
        customTokenRef.current = null;
        const token = await fbUser.getIdToken(forceRefresh);
        idTokenRef.current = token;
        const res = await fetch('/api/v1/me', {
          cache: 'no-store',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          setAuthError(err.error || 'Impossible de synchroniser votre compte.');
          setUser(null);
          return;
        }
        const data = await res.json();
        applyAuthenticatedBundle(data);
      } catch {
        setAuthError('Erreur de connexion au serveur d’authentification.');
      }
    },
    [applyAuthenticatedBundle]
  );

  const restoreCookieSession = useCallback(async (): Promise<boolean> => {
    try {
      const res = await fetch('/api/v1/auth/session', {
        cache: 'no-store',
        credentials: 'same-origin',
      });
      if (!res.ok) return false;
      const data = await res.json();
      if (data?.authenticated && typeof data.token === 'string' && data.profile) {
        applyAuthenticatedBundle(data, data.token);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, [applyAuthenticatedBundle]);

  const refreshSession = useCallback(async () => {
    if (customTokenRef.current) {
      try {
        const res = await fetch('/api/v1/me', {
          cache: 'no-store',
          headers: { Authorization: `Bearer ${customTokenRef.current}` },
        });
        if (res.ok) {
          const data = await res.json();
          applyAuthenticatedBundle(data);
        }
      } catch {
        // keep current state
      }
      return;
    }
    const fbUser = firebaseUserRef.current || auth.currentUser;
    if (!fbUser) return;
    await syncAuthenticatedUser(fbUser, true);
  }, [applyAuthenticatedBundle, syncAuthenticatedUser]);

  useEffect(() => {
    refreshPublicCorpus();
  }, [refreshPublicCorpus]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      firebaseUserRef.current = fbUser;
      if (fbUser) {
        await syncAuthenticatedUser(fbUser);
      } else if (!customTokenRef.current) {
        idTokenRef.current = null;
        const restored = await restoreCookieSession();
        if (!restored) {
          clearAuthenticatedState();
        }
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, [syncAuthenticatedUser, restoreCookieSession, clearAuthenticatedState]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      firebaseUserRef.current = cred.user;
      await syncAuthenticatedUser(cred.user);
      return { ok: true };
    } catch (error: any) {
      const code = error?.code || '';
      const msg =
        code === 'auth/popup-closed-by-user'
          ? 'Fenêtre de connexion fermée avant la fin de l’authentification.'
          : 'Impossible de finaliser la connexion Google. Vérifiez que les fenêtres contextuelles sont autorisées.';
      setAuthError(msg);
      return { ok: false, error: msg };
    }
  }, [syncAuthenticatedUser]);

  const checkEmailSetupStatus = useCallback(async (email: string) => {
    try {
      const res = await fetch('/api/v1/auth/check-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ email }),
      });
      if (!res.ok) return { requiresPasswordSetup: false };
      const data = await res.json();
      return {
        requiresPasswordSetup: Boolean(data.requiresPasswordSetup),
        email: data.email,
        suggestedName: data.suggestedName,
      };
    } catch {
      return { requiresPasswordSetup: false };
    }
  }, []);

  const signInWithPassword = useCallback(
    async (email: string, password: string) => {
      setAuthError(null);
      try {
        const res = await fetch('/api/v1/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json().catch(() => ({}));
        if (data?.requiresPasswordSetup) {
          return {
            ok: false,
            requiresPasswordSetup: true,
            email: data.email || email,
            suggestedName: data.suggestedName || '',
          };
        }
        if (!res.ok) {
          const msg = data.error || 'Identifiants invalides.';
          setAuthError(msg);
          return { ok: false, error: msg };
        }
        if (typeof data.token === 'string') {
          applyAuthenticatedBundle(data, data.token);
        }
        return { ok: true };
      } catch {
        const msg = 'Erreur réseau lors de la connexion.';
        setAuthError(msg);
        return { ok: false, error: msg };
      }
    },
    [applyAuthenticatedBundle]
  );

  const registerWithPassword = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      organization?: string;
      profileType?: UserProfile['profileType'];
    }) => {
      setAuthError(null);
      try {
        const res = await fetch('/api/v1/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const msg = data.error || 'Impossible de créer le compte.';
          setAuthError(msg);
          return { ok: false, error: msg };
        }
        if (typeof data.token === 'string') {
          applyAuthenticatedBundle(data, data.token);
        }
        return { ok: true };
      } catch {
        const msg = 'Erreur réseau lors de la création du compte.';
        setAuthError(msg);
        return { ok: false, error: msg };
      }
    },
    [applyAuthenticatedBundle]
  );

  const setupFirstPassword = useCallback(
    async (payload: { email: string; password: string; name?: string }) => {
      setAuthError(null);
      try {
        const res = await fetch('/api/v1/auth/setup-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const msg = data.error || 'Impossible d’enregistrer votre mot de passe.';
          setAuthError(msg);
          return { ok: false, error: msg };
        }
        if (typeof data.token === 'string') {
          applyAuthenticatedBundle(data, data.token);
        }
        return { ok: true };
      } catch {
        const msg = 'Erreur réseau lors de la configuration du mot de passe.';
        setAuthError(msg);
        return { ok: false, error: msg };
      }
    },
    [applyAuthenticatedBundle]
  );

  const changePassword = useCallback(
    async (payload: { currentPassword?: string; newPassword: string }) => {
      if (!hasActiveAuth()) return { ok: false, error: 'Non authentifié.' };
      try {
        const res = await authFetch('/api/v1/me/change-password', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return { ok: false, error: data.error || 'Modification du mot de passe impossible.' };
        }
        if (data.profile) {
          setUser(data.profile as UserProfile);
        }
        return { ok: true };
      } catch {
        return { ok: false, error: 'Erreur réseau lors de la mise à jour du mot de passe.' };
      }
    },
    [authFetch, hasActiveAuth]
  );

  const signOut = useCallback(async () => {
    await fetch('/api/v1/auth/logout', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
    }).catch(() => {});
    await firebaseSignOut(auth).catch(() => {});
    firebaseUserRef.current = null;
    idTokenRef.current = null;
    customTokenRef.current = null;
    clearAuthenticatedState();
  }, [clearAuthenticatedState]);

  const updateOwnProfile = useCallback(
    async (payload: {
      name?: string;
      organization?: string;
      phone?: string;
      avatarUrl?: string | null;
      profileType?: UserProfile['profileType'];
    }) => {
      if (!hasActiveAuth()) return { ok: false, error: 'Non authentifié.' };
      try {
        const res = await authFetch('/api/v1/me', {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) return { ok: false, error: data.error || 'Mise à jour impossible.' };
        setUser(data.profile as UserProfile);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Erreur réseau.' };
      }
    },
    [authFetch, hasActiveAuth]
  );

  const requestPasswordReset = useCallback(async () => {
    const email = user?.email || firebaseUserRef.current?.email;
    if (!email) return { ok: false, error: 'Aucune adresse courriel associée.' };
    try {
      await sendPasswordResetEmail(auth, email);
      return { ok: true };
    } catch (error: any) {
      return { ok: false, error: error?.message || 'Impossible d’envoyer le lien de réinitialisation.' };
    }
  }, [user]);

  const deleteOwnAccount = useCallback(async () => {
    if (!hasActiveAuth()) return { ok: false, error: 'Non authentifié.' };
    try {
      const res = await authFetch('/api/v1/me', { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { ok: false, error: data.error || 'Suppression impossible.' };
      await firebaseSignOut(auth).catch(() => {});
      firebaseUserRef.current = null;
      idTokenRef.current = null;
      customTokenRef.current = null;
      clearAuthenticatedState();
      return { ok: true };
    } catch {
      return { ok: false, error: 'Erreur réseau lors de la suppression.' };
    }
  }, [authFetch, hasActiveAuth, clearAuthenticatedState]);

  const toggleNotificationCategoryMute = useCallback((category: AppNotification['category']) => {
    setMutedNotificationCategories((prev) => {
      const next = prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category];
      writeLS('muted_notification_categories', next);
      return next;
    });
  }, []);

  const refreshNotifications = useCallback(async () => {
    try {
      const res = hasActiveAuth()
        ? await authFetch('/api/v1/notifications')
        : await fetch('/api/v1/notifications');
      if (!res.ok) return;
      const data = await res.json();
      if (!Array.isArray(data.items)) return;

      const normalized: AppNotification[] = hasActiveAuth()
        ? data.items
        : data.items.map((n: AppNotification) => ({
            ...n,
            isRead: guestReadNotifIds.includes(n.id),
          }));

      // Trigger browser Web Notification if opted in and a brand-new unread notification arrives
      if (knownNotifIdsRef.current.size > 0 && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
        const freshlyArrived = normalized.filter(
          (n) => !knownNotifIdsRef.current.has(n.id) && !n.isRead && !mutedNotificationCategories.includes(n.category)
        );
        for (const n of freshlyArrived.slice(0, 2)) {
          try {
            new Notification(n.title, {
              body: n.body,
              icon: '/images/socialeg-logo-scl.jpg',
              tag: n.id,
            });
          } catch {
            // Ignore restricted iframe Notification exceptions
          }
        }
      }

      knownNotifIdsRef.current = new Set(normalized.map((n) => n.id));
      setNotifications(normalized);
    } catch {
      // Ignore transient network errors
    }
  }, [authFetch, hasActiveAuth, guestReadNotifIds, mutedNotificationCategories]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void refreshNotifications();
      }
    }, 45_000);
    const handleFocus = () => {
      if (document.visibilityState === 'visible') {
        void refreshNotifications();
      }
    };
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleFocus);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleFocus);
    };
  }, [refreshNotifications]);

  const markNotificationRead = useCallback(
    async (notificationId: string) => {
      setNotifications((prev) => prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n)));
      if (hasActiveAuth()) {
        const res = await authFetch('/api/v1/me/notifications/read', {
          method: 'POST',
          body: JSON.stringify({ notificationId, read: true }),
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.notifications)) setNotifications(data.notifications);
        }
        return;
      }
      setGuestReadNotifIds((prev) => {
        const next = prev.includes(notificationId) ? prev : [...prev, notificationId];
        writeLS('read_notifications', next);
        return next;
      });
    },
    [authFetch, hasActiveAuth]
  );

  const markNotificationUnread = useCallback(
    async (notificationId: string) => {
      setNotifications((prev) => prev.map((n) => (n.id === notificationId ? { ...n, isRead: false } : n)));
      if (hasActiveAuth()) {
        const res = await authFetch('/api/v1/me/notifications/read', {
          method: 'POST',
          body: JSON.stringify({ notificationId, read: false }),
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.notifications)) setNotifications(data.notifications);
        }
        return;
      }
      setGuestReadNotifIds((prev) => {
        const next = prev.filter((id) => id !== notificationId);
        writeLS('read_notifications', next);
        return next;
      });
    },
    [authFetch, hasActiveAuth]
  );

  const markAllNotificationsRead = useCallback(async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    if (hasActiveAuth()) {
      const res = await authFetch('/api/v1/me/notifications/read', {
        method: 'POST',
        body: JSON.stringify({ read: true }),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.notifications)) setNotifications(data.notifications);
      }
      return;
    }
    const allIds = notifications.map((n) => n.id);
    setGuestReadNotifIds(allIds);
    writeLS('read_notifications', allIds);
  }, [authFetch, hasActiveAuth, notifications]);

  const deleteNotification = useCallback(
    async (notificationId: string) => {
      if (!hasActiveAuth()) {
        return { ok: false, error: 'Connectez-vous pour gérer vos notifications personnelles.' };
      }
      try {
        const res = await authFetch(`/api/v1/me/notifications/${encodeURIComponent(notificationId)}`, {
          method: 'DELETE',
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return { ok: false, error: data.error || 'Suppression impossible.' };
        }
        if (Array.isArray(data.notifications)) {
          setNotifications(data.notifications);
        } else {
          setNotifications((prev) => prev.filter((n) => n.id !== notificationId));
        }
        return { ok: true };
      } catch {
        return { ok: false, error: 'Erreur réseau lors de la suppression.' };
      }
    },
    [authFetch, hasActiveAuth]
  );

  const broadcastNotification = useCallback(
    async (payload: {
      title: string;
      body: string;
      category: AppNotification['category'];
      linkPath?: string;
    }) => {
      if (!hasActiveAuth()) {
        return { ok: false, error: 'Authentification administrateur requise.' };
      }
      try {
        const res = await authFetch('/api/v1/admin/notifications', {
          method: 'POST',
          body: JSON.stringify({
            title: payload.title.trim(),
            body: payload.body.trim(),
            category: payload.category,
            linkPath: payload.linkPath?.trim() || null,
            userUid: null,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return { ok: false, error: data.error || 'Impossible de diffuser la notification.' };
        }
        await refreshNotifications();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Erreur réseau lors de la diffusion.' };
      }
    },
    [authFetch, hasActiveAuth, refreshNotifications]
  );

  const createAppointment = useCallback(
    async (payload: {
      expertId: string;
      requesterName: string;
      requesterEmail: string;
      requesterPhone?: string;
      preferredDate: string;
      subject: string;
      notes?: string;
    }) => {
      if (!hasActiveAuth()) {
        return { ok: false, error: 'Veuillez vous connecter pour réserver un rendez-vous.' };
      }
      try {
        const res = await authFetch('/api/v1/me/appointments', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) return { ok: false, error: data.error || 'Impossible d’enregistrer le rendez-vous.' };
        if (Array.isArray(data.appointments)) setAppointments(data.appointments);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Erreur réseau.' };
      }
    },
    [authFetch]
  );

  const cancelAppointment = useCallback(
    async (id: string) => {
      if (!hasActiveAuth()) return;
      const res = await authFetch(`/api/v1/me/appointments/${encodeURIComponent(id)}/cancel`, {
        method: 'PATCH',
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.appointments)) setAppointments(data.appointments);
      }
    },
    [authFetch]
  );

  const cancelActiveSubscription = useCallback(async () => {
    if (!hasActiveAuth()) return { ok: false, error: 'Non authentifié.' };
    try {
      const res = await authFetch('/api/v1/me/subscription/cancel', { method: 'POST' });
      const data = await res.json();
      if (!res.ok) return { ok: false, error: data.error || 'Résiliation impossible.' };
      await refreshSession();
      return { ok: true };
    } catch {
      return { ok: false, error: 'Erreur réseau.' };
    }
  }, [authFetch, refreshSession]);

  const downloadOfficialExport = useCallback(
    async (url: string, filename: string) => {
      try {
        const res = await authFetch(url, { method: 'GET' });
        if (res.status === 401 || res.status === 403) {
          const data = await res.json().catch(() => ({}));
          return {
            ok: false,
            subscriptionRequired: true,
            error: data.error || 'Un abonnement Socialeg Pro est requis pour cet export officiel.',
          };
        }
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          return { ok: false, error: data.error || 'Impossible de télécharger le fichier.' };
        }
        const blob = await res.blob();
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = objectUrl;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Erreur réseau lors du téléchargement.' };
      }
    },
    [authFetch]
  );

  const toggleBookmark = useCallback(
    async (item: Omit<BookmarkItem, 'addedAt'>) => {
      if (hasActiveAuth()) {
        const res = await authFetch('/api/v1/me/bookmarks/toggle', {
          method: 'POST',
          body: JSON.stringify(item),
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.bookmarks)) setBookmarks(data.bookmarks);
        }
        return;
      }

      setBookmarks((prev) => {
        const exists = prev.some((b) => b.id === item.id);
        const next = exists
          ? prev.filter((b) => b.id !== item.id)
          : [{ ...item, addedAt: new Date().toISOString() }, ...prev];
        writeLS('bookmarks', next);
        return next;
      });
    },
    [authFetch]
  );

  const isBookmarked = useCallback((id: string) => bookmarks.some((b) => b.id === id), [bookmarks]);

  const assignBookmarkCollection = useCallback(
    async (bookmarkId: string, collectionId?: string) => {
      if (hasActiveAuth()) {
        const res = await authFetch(`/api/v1/me/bookmarks/${encodeURIComponent(bookmarkId)}/collection`, {
          method: 'PATCH',
          body: JSON.stringify({ collectionId: collectionId || null }),
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.bookmarks)) setBookmarks(data.bookmarks);
        }
        return;
      }

      setBookmarks((prev) => {
        const next = prev.map((b) => (b.id === bookmarkId ? { ...b, collectionId } : b));
        writeLS('bookmarks', next);
        return next;
      });
    },
    [authFetch]
  );

  const createCollection = useCallback(
    async (name: string, description: string) => {
      if (hasActiveAuth()) {
        const res = await authFetch('/api/v1/me/collections', {
          method: 'POST',
          body: JSON.stringify({ name: name.trim(), description: description.trim() }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.item) setCollections((prev) => [data.item, ...prev]);
        }
        return;
      }

      const col: UserCollection = {
        id: `col-${Date.now()}`,
        name: name.trim(),
        description: description.trim(),
        createdAt: new Date().toISOString(),
      };
      setCollections((prev) => {
        const next = [col, ...prev];
        writeLS('collections', next);
        return next;
      });
    },
    [authFetch]
  );

  const deleteCollection = useCallback(
    async (id: string) => {
      if (hasActiveAuth()) {
        await authFetch(`/api/v1/me/collections/${encodeURIComponent(id)}`, { method: 'DELETE' });
        setCollections((prev) => prev.filter((c) => c.id !== id));
        return;
      }

      setCollections((prev) => {
        const next = prev.filter((c) => c.id !== id);
        writeLS('collections', next);
        return next;
      });
    },
    [authFetch]
  );

  const saveSearch = useCallback(
    async (label: string, queryString: string) => {
      if (hasActiveAuth()) {
        const res = await authFetch('/api/v1/me/saved-searches', {
          method: 'POST',
          body: JSON.stringify({ label, queryString }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.item) setSavedSearches((prev) => [data.item, ...prev.filter((s) => s.queryString !== queryString)]);
        }
        return;
      }

      const item: SavedSearchItem = {
        id: `ss-${Date.now()}`,
        label,
        queryString,
        createdAt: new Date().toISOString(),
      };
      setSavedSearches((prev) => {
        const next = [item, ...prev.filter((s) => s.queryString !== queryString)];
        writeLS('saved_searches', next);
        return next;
      });
    },
    [authFetch]
  );

  const removeSavedSearch = useCallback(
    async (id: string) => {
      if (hasActiveAuth()) {
        await authFetch(`/api/v1/me/saved-searches/${encodeURIComponent(id)}`, { method: 'DELETE' });
        setSavedSearches((prev) => prev.filter((s) => s.id !== id));
        return;
      }

      setSavedSearches((prev) => {
        const next = prev.filter((s) => s.id !== id);
        writeLS('saved_searches', next);
        return next;
      });
    },
    [authFetch]
  );

  const addAlert = useCallback(
    async (topic: string, frequency: LegalAlertItem['frequency']) => {
      if (hasActiveAuth()) {
        const res = await authFetch('/api/v1/me/alerts', {
          method: 'POST',
          body: JSON.stringify({ topic, frequency }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.item) setAlerts((prev) => [data.item, ...prev]);
        }
        return;
      }

      const item: LegalAlertItem = {
        id: `alert-${Date.now()}`,
        topic,
        frequency,
        active: true,
        createdAt: new Date().toISOString(),
      };
      setAlerts((prev) => {
        const next = [item, ...prev];
        writeLS('alerts', next);
        return next;
      });
    },
    [authFetch]
  );

  const toggleAlertActive = useCallback(
    async (id: string) => {
      const target = alerts.find((a) => a.id === id);
      const nextActive = target ? !target.active : true;
      if (hasActiveAuth()) {
        await authFetch(`/api/v1/me/alerts/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          body: JSON.stringify({ active: nextActive }),
        });
        setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, active: nextActive } : a)));
        return;
      }

      setAlerts((prev) => {
        const next = prev.map((a) => (a.id === id ? { ...a, active: !a.active } : a));
        writeLS('alerts', next);
        return next;
      });
    },
    [alerts, authFetch]
  );

  const removeAlert = useCallback(
    async (id: string) => {
      if (hasActiveAuth()) {
        await authFetch(`/api/v1/me/alerts/${encodeURIComponent(id)}`, { method: 'DELETE' });
        setAlerts((prev) => prev.filter((a) => a.id !== id));
        return;
      }

      setAlerts((prev) => {
        const next = prev.filter((a) => a.id !== id);
        writeLS('alerts', next);
        return next;
      });
    },
    [authFetch]
  );

  const saveNote = useCallback(
    async (targetId: string, text: string) => {
      setNotes((prev) => {
        const next = { ...prev, [targetId]: text };
        if (!hasActiveAuth()) writeLS('notes', next);
        return next;
      });
      if (hasActiveAuth()) {
        await authFetch(`/api/v1/me/notes/${encodeURIComponent(targetId)}`, {
          method: 'PUT',
          body: JSON.stringify({ content: text }),
        });
      }
    },
    [authFetch]
  );

  const recordVisit = useCallback((item: Omit<ReadingHistoryItem, 'visitedAt'>) => {
    setHistory((prev) => {
      const filtered = prev.filter((h) => h.path !== item.path);
      const next = [{ ...item, visitedAt: new Date().toISOString() }, ...filtered].slice(0, 20);
      writeLS('history', next);
      return next;
    });
  }, []);

  const submitErrorReport = useCallback(
    async (payload: {
      documentRef: string;
      documentPath: string;
      category: ErrorReportItem['category'];
      description: string;
      reporterEmail?: string;
    }) => {
      try {
        const res = await authFetch('/api/v1/error-reports', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || 'Impossible d’enregistrer le signalement.' };
        }
        return { ok: true };
      } catch {
        return { ok: false, error: 'Erreur réseau lors de l’envoi du signalement.' };
      }
    },
    [authFetch]
  );

  const submitContactMessage = useCallback(
    async (payload: {
      senderName: string;
      senderEmail: string;
      organization?: string;
      subject: string;
      message: string;
    }) => {
      try {
        const res = await authFetch('/api/v1/contact', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || 'Impossible d’envoyer votre message.' };
        }
        return { ok: true };
      } catch {
        return { ok: false, error: 'Erreur réseau lors de la transmission.' };
      }
    },
    [authFetch]
  );

  const hasProAccess = Boolean(user?.hasProAccess);
  const isAdminUser = useMemo(() => isAuthorizedAdminUser(user), [user]);
  const unreadNotificationsCount = useMemo(
    () =>
      notifications.filter(
        (n) => !n.isRead && !mutedNotificationCategories.includes(n.category)
      ).length,
    [notifications, mutedNotificationCategories]
  );
  const hrRates = useMemo(() => resolveHrRatesFromSettings(siteSettings), [siteSettings]);
  const editorialMedia = useMemo(() => resolveEditorialMedia(siteSettings), [siteSettings]);
  const expertsEnabled = useMemo(
    () => isModuleEnabled(siteSettings, 'module_experts_enabled', FEATURES.EXPERTS_ENABLED),
    [siteSettings]
  );
  const toolsEnabled = useMemo(
    () => isModuleEnabled(siteSettings, 'module_outils_rh_enabled', true),
    [siteSettings]
  );
  const subscriptionsEnabled = useMemo(
    () => isModuleEnabled(siteSettings, 'module_abonnements_enabled', true),
    [siteSettings]
  );

  return (
    <AppContext.Provider
      value={{
        user,
        hasProAccess,
        isAdminUser,
        authLoading,
        authError,
        signInWithGoogle,
        checkEmailSetupStatus,
        signInWithPassword,
        registerWithPassword,
        setupFirstPassword,
        changePassword,
        signOut,
        refreshSession,
        getIdToken,
        authFetch,
        updateOwnProfile,
        requestPasswordReset,
        deleteOwnAccount,
        codes,
        publishedDocuments,
        decisions,
        agreements,
        instruments,
        topics,
        news,
        resources,
        glossary,
        sources,
        categories,
        experts,
        analyses,
        magazines,
        plans,
        paymentGatewaysStatus,
        siteSettings,
        cmsPages,
        hrTools,
        hrRates,
        editorialMedia,
        expertsEnabled,
        toolsEnabled,
        subscriptionsEnabled,
        refreshPublicCorpus,
        notifications,
        unreadNotificationsCount,
        mutedNotificationCategories,
        toggleNotificationCategoryMute,
        refreshNotifications,
        markNotificationRead,
        markNotificationUnread,
        markAllNotificationsRead,
        deleteNotification,
        broadcastNotification,
        appointments,
        createAppointment,
        cancelAppointment,
        subscriptions,
        payments,
        cancelActiveSubscription,
        downloadOfficialExport,
        readingTheme,
        setReadingTheme,
        readingFontSize,
        setReadingFontSize,
        globalDarkMode,
        toggleGlobalDarkMode,
        offlineSavedIds,
        saveForOffline,
        removeOfflineItem,
        isSavedOffline,
        bookmarks,
        toggleBookmark,
        isBookmarked,
        assignBookmarkCollection,
        collections,
        createCollection,
        deleteCollection,
        savedSearches,
        saveSearch,
        removeSavedSearch,
        alerts,
        addAlert,
        toggleAlertActive,
        removeAlert,
        notes,
        saveNote,
        history,
        recordVisit,
        submitErrorReport,
        submitContactMessage,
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
