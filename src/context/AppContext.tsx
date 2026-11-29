import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut as firebaseSignOut, type User as FirebaseUser } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import { LEGAL_CODES } from '../data/codesData';
import { LEGAL_DOCUMENTS } from '../data/legislationData';
import { COLLECTIVE_AGREEMENTS, COURT_DECISIONS, INTERNATIONAL_INSTRUMENTS } from '../data/collectiveAndIntlData';
import { NEWS_ARTICLES, PRACTICAL_RESOURCES, TOPIC_DOSSIERS } from '../data/topicsAndResourcesData';
import { GLOSSARY_ENTRIES, OFFICIAL_SOURCES } from '../data/sources';
import type {
  BookmarkItem,
  CollectiveAgreement,
  CourtDecision,
  ErrorReportItem,
  GlossaryEntry,
  InternationalInstrument,
  LegalAlertItem,
  LegalCode,
  LegalDocument,
  NewsArticle,
  OfficialSource,
  PracticalResource,
  SavedSearchItem,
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

interface AppContextValue {
  user: UserProfile | null;
  authLoading: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  authFetch: (input: string, init?: RequestInit) => Promise<Response>;
  updateOwnProfile: (payload: {
    name?: string;
    organization?: string;
    profileType?: UserProfile['profileType'];
  }) => Promise<{ ok: boolean; error?: string }>;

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
  siteSettings: Record<string, string>;
  refreshPublicCorpus: () => Promise<void>;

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

  const [user, setUser] = useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  // Live PostgreSQL corpus (pre-populated with initial corpus for instant first paint, hydrated from Cloud SQL)
  const [codes, setCodes] = useState<LegalCode[]>(LEGAL_CODES);
  const [publishedDocuments, setPublishedDocuments] = useState<LegalDocument[]>(
    LEGAL_DOCUMENTS.filter((d) => d.workflowStatus === 'PUBLIE')
  );
  const [decisions, setDecisions] = useState<CourtDecision[]>(COURT_DECISIONS);
  const [agreements, setAgreements] = useState<CollectiveAgreement[]>(COLLECTIVE_AGREEMENTS);
  const [instruments, setInstruments] = useState<InternationalInstrument[]>(INTERNATIONAL_INSTRUMENTS);
  const [topics, setTopics] = useState<TopicDossier[]>(TOPIC_DOSSIERS);
  const [news, setNews] = useState<NewsArticle[]>(NEWS_ARTICLES);
  const [resources, setResources] = useState<PracticalResource[]>(PRACTICAL_RESOURCES);
  const [glossary, setGlossary] = useState<GlossaryEntry[]>(GLOSSARY_ENTRIES);
  const [sources, setSources] = useState<OfficialSource[]>(OFFICIAL_SOURCES);
  const [siteSettings, setSiteSettings] = useState<Record<string, string>>({});

  // Personal workspace state
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => readLS<BookmarkItem[]>('bookmarks', []));
  const [collections, setCollections] = useState<UserCollection[]>(() => readLS<UserCollection[]>('collections', []));
  const [savedSearches, setSavedSearches] = useState<SavedSearchItem[]>(() => readLS<SavedSearchItem[]>('saved_searches', []));
  const [alerts, setAlerts] = useState<LegalAlertItem[]>(() => readLS<LegalAlertItem[]>('alerts', []));
  const [notes, setNotes] = useState<Record<string, string>>(() => readLS<Record<string, string>>('notes', {}));
  const [history, setHistory] = useState<ReadingHistoryItem[]>(() => readLS<ReadingHistoryItem[]>('history', []));

  const getIdToken = useCallback(async (): Promise<string | null> => {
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
      if (data.settings && typeof data.settings === 'object') setSiteSettings(data.settings);
    } catch {
      // Keep initial fallback seamlessly if offline
    }
  }, []);

  const syncAuthenticatedUser = useCallback(async (fbUser: FirebaseUser, forceRefresh = false) => {
    try {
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
      setUser(data.profile as UserProfile);
      setAuthError(null);
      if (data.workspace) {
        setBookmarks(data.workspace.bookmarks || []);
        setCollections(data.workspace.collections || []);
        setAlerts(data.workspace.alerts || []);
        setSavedSearches(data.workspace.savedSearches || []);
        setNotes(data.workspace.notes || {});
      }
    } catch {
      setAuthError('Erreur de connexion au serveur d’authentification.');
    }
  }, []);

  const refreshSession = useCallback(async () => {
    const fbUser = firebaseUserRef.current || auth.currentUser;
    if (!fbUser) return;
    await syncAuthenticatedUser(fbUser, true);
  }, [syncAuthenticatedUser]);

  useEffect(() => {
    refreshPublicCorpus();
  }, [refreshPublicCorpus]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      firebaseUserRef.current = fbUser;
      if (fbUser) {
        await syncAuthenticatedUser(fbUser);
      } else {
        idTokenRef.current = null;
        setUser(null);
        setBookmarks(readLS<BookmarkItem[]>('bookmarks', []));
        setCollections(readLS<UserCollection[]>('collections', []));
        setAlerts(readLS<LegalAlertItem[]>('alerts', []));
        setSavedSearches(readLS<SavedSearchItem[]>('saved_searches', []));
        setNotes(readLS<Record<string, string>>('notes', {}));
      }
      setAuthLoading(false);
    });
    return () => unsub();
  }, [syncAuthenticatedUser]);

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

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
    firebaseUserRef.current = null;
    idTokenRef.current = null;
    setUser(null);
  }, []);

  const updateOwnProfile = useCallback(
    async (payload: { name?: string; organization?: string; profileType?: UserProfile['profileType'] }) => {
      if (!firebaseUserRef.current) return { ok: false, error: 'Non authentifié.' };
      try {
        const res = await authFetch('/api/v1/me', {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) return { ok: false, error: data.error || 'Mise à jour impossible.' };
        setUser((prev) =>
          prev
            ? {
                ...prev,
                name: data.profile.name,
                organization: data.profile.organization || undefined,
                profileType: data.profile.profileType,
              }
            : prev
        );
        return { ok: true };
      } catch {
        return { ok: false, error: 'Erreur réseau.' };
      }
    },
    [authFetch]
  );

  const toggleBookmark = useCallback(
    async (item: Omit<BookmarkItem, 'addedAt'>) => {
      if (firebaseUserRef.current) {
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
      if (firebaseUserRef.current) {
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
      if (firebaseUserRef.current) {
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
      if (firebaseUserRef.current) {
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
      if (firebaseUserRef.current) {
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
      if (firebaseUserRef.current) {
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
      if (firebaseUserRef.current) {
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
      if (firebaseUserRef.current) {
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
      if (firebaseUserRef.current) {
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
        if (!firebaseUserRef.current) writeLS('notes', next);
        return next;
      });
      if (firebaseUserRef.current) {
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

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        authError,
        signInWithGoogle,
        signOut,
        refreshSession,
        getIdToken,
        authFetch,
        updateOwnProfile,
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
        siteSettings,
        refreshPublicCorpus,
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
