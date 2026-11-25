import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { LEGAL_DOCUMENTS } from '../data/legislationData';
import type {
  AuditLogEntry,
  BookmarkItem,
  EditorialWorkflowStatus,
  ErrorReportItem,
  LegalAlertItem,
  LegalDocument,
  SavedSearchItem,
  UserCollection,
  UserProfile,
  UserRole,
} from '../types/legal';

interface ReadingHistoryItem {
  path: string;
  title: string;
  reference: string;
  visitedAt: string;
}

interface AppContextValue {
  user: UserProfile | null;
  signIn: (profile: UserProfile) => void;
  signOut: () => void;
  verifyEmail: () => void;

  bookmarks: BookmarkItem[];
  toggleBookmark: (item: Omit<BookmarkItem, 'addedAt'>) => Promise<void>;
  isBookmarked: (id: string) => boolean;
  assignBookmarkCollection: (bookmarkId: string, collectionId?: string) => void;

  collections: UserCollection[];
  createCollection: (name: string, description: string) => void;
  deleteCollection: (id: string) => void;

  savedSearches: SavedSearchItem[];
  saveSearch: (label: string, queryString: string) => void;
  removeSavedSearch: (id: string) => void;

  alerts: LegalAlertItem[];
  addAlert: (topic: string, frequency: LegalAlertItem['frequency']) => Promise<void>;
  toggleAlertActive: (id: string) => void;
  removeAlert: (id: string) => void;

  notes: Record<string, string>;
  saveNote: (targetId: string, text: string) => void;

  history: ReadingHistoryItem[];
  recordVisit: (item: Omit<ReadingHistoryItem, 'visitedAt'>) => void;

  documents: LegalDocument[];
  publishedDocuments: LegalDocument[];
  errorReports: ErrorReportItem[];
  auditLogs: AuditLogEntry[];
  submitErrorReport: (payload: {
    documentRef: string;
    documentPath: string;
    category: ErrorReportItem['category'];
    description: string;
    reporterEmail?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  updateErrorReportStatus: (
    id: string,
    status: ErrorReportItem['status'],
    resolutionNote: string,
    actor: string,
    role: UserRole
  ) => Promise<void>;
  createAdminDocument: (payload: Record<string, unknown>, isImport?: boolean) => Promise<{
    ok: boolean;
    error?: string;
    duplicates?: Array<{ id: string; title: string; reference: string; reason: string }>;
  }>;
  transitionDocumentStatus: (
    documentId: string,
    targetStatus: EditorialWorkflowStatus,
    actor: string,
    role: UserRole,
    note?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  refreshServerData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_PREFIX = 'socialeg_v1_';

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
  const [user, setUser] = useState<UserProfile | null>(() => readLS<UserProfile | null>('user', null));
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() => readLS<BookmarkItem[]>('bookmarks', []));
  const [collections, setCollections] = useState<UserCollection[]>(() =>
    readLS<UserCollection[]>('collections', [
      {
        id: 'col-rupture',
        name: 'Procédures de rupture et licenciement',
        description: 'Articles du Code du travail et décrets applicables aux ruptures de contrat.',
        createdAt: '2026-10-10T08:00:00.000Z',
      },
      {
        id: 'col-cnps',
        name: 'Obligations CNPS et CMU',
        description: 'Références relatives aux cotisations, DISA et couverture maladie.',
        createdAt: '2026-10-12T08:00:00.000Z',
      },
    ])
  );
  const [savedSearches, setSavedSearches] = useState<SavedSearchItem[]>(() =>
    readLS<SavedSearchItem[]>('saved_searches', [
      {
        id: 'ss-1',
        label: 'Licenciement économique (Code du travail)',
        queryString: '?q=licenciement+%C3%A9conomique&type=CODE',
        createdAt: '2026-10-14T10:00:00.000Z',
      },
    ])
  );
  const [alerts, setAlerts] = useState<LegalAlertItem[]>(() => readLS<LegalAlertItem[]>('alerts', []));
  const [notes, setNotes] = useState<Record<string, string>>(() => readLS<Record<string, string>>('notes', {}));
  const [history, setHistory] = useState<ReadingHistoryItem[]>(() => readLS<ReadingHistoryItem[]>('history', []));

  const [documents, setDocuments] = useState<LegalDocument[]>(LEGAL_DOCUMENTS);
  const [errorReports, setErrorReports] = useState<ErrorReportItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  const refreshServerData = useCallback(async () => {
    try {
      const [docsRes, reportsRes, auditRes, alertsRes] = await Promise.all([
        fetch('/api/v1/documents?scope=admin'),
        fetch('/api/v1/error-reports'),
        fetch('/api/v1/admin/audit-logs'),
        fetch('/api/v1/alerts'),
      ]);
      if (docsRes.ok) {
        const d = await docsRes.json();
        if (Array.isArray(d.items)) setDocuments(d.items);
      }
      if (reportsRes.ok) {
        const r = await reportsRes.json();
        if (Array.isArray(r.items)) setErrorReports(r.items);
      }
      if (auditRes.ok) {
        const a = await auditRes.json();
        if (Array.isArray(a.items)) setAuditLogs(a.items);
      }
      if (alertsRes.ok) {
        const al = await alertsRes.json();
        if (Array.isArray(al.items) && al.items.length > 0) {
          setAlerts((prev) => (prev.length > 0 ? prev : al.items));
        }
      }
    } catch {
      // Keep local fallback seamlessly
    }
  }, []);

  useEffect(() => {
    refreshServerData();
  }, [refreshServerData]);

  const signIn = useCallback((profile: UserProfile) => {
    setUser(profile);
    writeLS('user', profile);
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
    writeLS('user', null);
  }, []);

  const verifyEmail = useCallback(() => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, emailVerified: true };
      writeLS('user', updated);
      return updated;
    });
  }, []);

  const toggleBookmark = useCallback(async (item: Omit<BookmarkItem, 'addedAt'>) => {
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.id === item.id);
      const next = exists ? prev.filter((b) => b.id !== item.id) : [{ ...item, addedAt: new Date().toISOString() }, ...prev];
      writeLS('bookmarks', next);
      return next;
    });
    try {
      await fetch('/api/v1/bookmarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
    } catch {
      // Local state already updated
    }
  }, []);

  const isBookmarked = useCallback((id: string) => bookmarks.some((b) => b.id === id), [bookmarks]);

  const assignBookmarkCollection = useCallback((bookmarkId: string, collectionId?: string) => {
    setBookmarks((prev) => {
      const next = prev.map((b) => (b.id === bookmarkId ? { ...b, collectionId } : b));
      writeLS('bookmarks', next);
      return next;
    });
  }, []);

  const createCollection = useCallback((name: string, description: string) => {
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
  }, []);

  const deleteCollection = useCallback((id: string) => {
    setCollections((prev) => {
      const next = prev.filter((c) => c.id !== id);
      writeLS('collections', next);
      return next;
    });
  }, []);

  const saveSearch = useCallback((label: string, queryString: string) => {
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
  }, []);

  const removeSavedSearch = useCallback((id: string) => {
    setSavedSearches((prev) => {
      const next = prev.filter((s) => s.id !== id);
      writeLS('saved_searches', next);
      return next;
    });
  }, []);

  const addAlert = useCallback(async (topic: string, frequency: LegalAlertItem['frequency']) => {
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
    try {
      await fetch('/api/v1/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, frequency }),
      });
    } catch {
      // Local alert preserved
    }
  }, []);

  const toggleAlertActive = useCallback((id: string) => {
    setAlerts((prev) => {
      const next = prev.map((a) => (a.id === id ? { ...a, active: !a.active } : a));
      writeLS('alerts', next);
      return next;
    });
  }, []);

  const removeAlert = useCallback((id: string) => {
    setAlerts((prev) => {
      const next = prev.filter((a) => a.id !== id);
      writeLS('alerts', next);
      return next;
    });
  }, []);

  const saveNote = useCallback((targetId: string, text: string) => {
    setNotes((prev) => {
      const next = { ...prev, [targetId]: text };
      writeLS('notes', next);
      return next;
    });
  }, []);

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
        const res = await fetch('/api/v1/error-reports', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || 'Impossible d’enregistrer le signalement.' };
        }
        await refreshServerData();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Erreur réseau lors de l’envoi du signalement.' };
      }
    },
    [refreshServerData]
  );

  const updateErrorReportStatus = useCallback(
    async (id: string, status: ErrorReportItem['status'], resolutionNote: string, actor: string, role: UserRole) => {
      await fetch(`/api/v1/error-reports/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, resolutionNote, actor, role }),
      });
      await refreshServerData();
    },
    [refreshServerData]
  );

  const createAdminDocument = useCallback(
    async (payload: Record<string, unknown>, isImport = false) => {
      try {
        const endpoint = isImport ? '/api/v1/admin/imports' : '/api/v1/admin/documents';
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || 'Création refusée par le serveur.' };
        }
        await refreshServerData();
        return { ok: true, duplicates: data.duplicates || [] };
      } catch {
        return { ok: false, error: 'Erreur de communication avec le serveur.' };
      }
    },
    [refreshServerData]
  );

  const transitionDocumentStatus = useCallback(
    async (documentId: string, targetStatus: EditorialWorkflowStatus, actor: string, role: UserRole, note?: string) => {
      try {
        const endpoint = targetStatus === 'PUBLIE' ? '/api/v1/admin/publications' : '/api/v1/admin/reviews';
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ documentId, targetStatus, actor, role, note }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || 'Transition non autorisée.' };
        }
        await refreshServerData();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Erreur de communication avec le serveur.' };
      }
    },
    [refreshServerData]
  );

  const publishedDocuments = documents.filter((d) => d.workflowStatus === 'PUBLIE');

  return (
    <AppContext.Provider
      value={{
        user,
        signIn,
        signOut,
        verifyEmail,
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
        documents,
        publishedDocuments,
        errorReports,
        auditLogs,
        submitErrorReport,
        updateErrorReportStatus,
        createAdminDocument,
        transitionDocumentStatus,
        refreshServerData,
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
