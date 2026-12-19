import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { DEFAULT_VISIBILITY } from './constants';

const VISIBILITY_STORAGE_KEY = 'civista_portal_visibility';

function mergeVisibility(raw) {
  return {
    pages: {
      ...DEFAULT_VISIBILITY.pages,
      ...(raw?.pages || {}),
    },
    homeSections: {
      ...DEFAULT_VISIBILITY.homeSections,
      ...(raw?.homeSections || {}),
    },
    showSampleRecruiters:
      raw?.showSampleRecruiters !== undefined
        ? Boolean(raw.showSampleRecruiters)
        : DEFAULT_VISIBILITY.showSampleRecruiters,
  };
}

function readCachedVisibility() {
  try {
    const raw = localStorage.getItem(VISIBILITY_STORAGE_KEY);
    if (!raw) return DEFAULT_VISIBILITY;
    return mergeVisibility(JSON.parse(raw));
  } catch {
    return DEFAULT_VISIBILITY;
  }
}

function cacheVisibility(val) {
  try {
    localStorage.setItem(VISIBILITY_STORAGE_KEY, JSON.stringify(val));
  } catch {
    // Ignore storage errors
  }
}

const VisibilityContext = createContext({
  visibility: DEFAULT_VISIBILITY,
  updateVisibility: async () => {},
  saving: false,
});

export function VisibilityProvider({ children }) {
  const [visibility, setVisibility] = useState(readCachedVisibility);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return undefined;

    const visRef = doc(db, 'portal_config', 'visibility');
    const unsub = onSnapshot(
      visRef,
      (snap) => {
        if (snap.exists()) {
          const next = mergeVisibility(snap.data());
          setVisibility(next);
          cacheVisibility(next);
        }
      },
      () => {
        // Ignore read error and keep default/cached visibility
      }
    );

    return () => unsub();
  }, []);

  const updateVisibility = useCallback(
    async (updater) => {
      const next = mergeVisibility(
        typeof updater === 'function' ? updater(visibility) : { ...visibility, ...updater }
      );
      setVisibility(next);
      cacheVisibility(next);

      if (!isFirebaseConfigured || !db) {
        return;
      }

      setSaving(true);
      try {
        await setDoc(doc(db, 'portal_config', 'visibility'), next, { merge: true });
      } finally {
        setSaving(false);
      }
    },
    [visibility]
  );

  return (
    <VisibilityContext.Provider value={{ visibility, updateVisibility, saving }}>
      {children}
    </VisibilityContext.Provider>
  );
}

export function useVisibility() {
  return useContext(VisibilityContext);
}
