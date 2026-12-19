import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { DEFAULT_CONTACT_CONFIG } from './constants';

const CONTACT_STORAGE_KEY = 'civista_webs2_contact';

function mergeContact(raw) {
  return {
    email: raw?.email !== undefined ? String(raw.email) : DEFAULT_CONTACT_CONFIG.email,
    phone: raw?.phone !== undefined ? String(raw.phone) : DEFAULT_CONTACT_CONFIG.phone,
    instagramUrl:
      raw?.instagramUrl !== undefined ? String(raw.instagramUrl) : DEFAULT_CONTACT_CONFIG.instagramUrl,
    youtubeUrl:
      raw?.youtubeUrl !== undefined ? String(raw.youtubeUrl) : DEFAULT_CONTACT_CONFIG.youtubeUrl,
    linkedinUrl:
      raw?.linkedinUrl !== undefined ? String(raw.linkedinUrl) : DEFAULT_CONTACT_CONFIG.linkedinUrl,
    websiteUrl:
      raw?.websiteUrl !== undefined ? String(raw.websiteUrl) : DEFAULT_CONTACT_CONFIG.websiteUrl,
  };
}

function readCachedContact() {
  try {
    const raw = localStorage.getItem(CONTACT_STORAGE_KEY);
    if (!raw) return DEFAULT_CONTACT_CONFIG;
    return mergeContact(JSON.parse(raw));
  } catch {
    return DEFAULT_CONTACT_CONFIG;
  }
}

function cacheContact(val) {
  try {
    localStorage.setItem(CONTACT_STORAGE_KEY, JSON.stringify(val));
  } catch {
    // Ignore storage errors
  }
}

const SiteConfigContext = createContext({
  contactConfig: DEFAULT_CONTACT_CONFIG,
  updateContactConfig: async () => {},
  saving: false,
});

export function SiteConfigProvider({ children }) {
  const [contactConfig, setContactConfig] = useState(readCachedContact);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return undefined;

    const contactRef = doc(db, 'portal_config', 'contact');
    const unsub = onSnapshot(
      contactRef,
      (snap) => {
        if (snap.exists()) {
          const next = mergeContact(snap.data());
          setContactConfig(next);
          cacheContact(next);
        }
      },
      () => {
        // Keep cached or default contact config if read fails
      }
    );

    return () => unsub();
  }, []);

  const updateContactConfig = useCallback(async (nextValues) => {
    const next = mergeContact(nextValues);
    setContactConfig(next);
    cacheContact(next);

    if (!isFirebaseConfigured || !db) {
      return;
    }

    setSaving(true);
    try {
      await setDoc(doc(db, 'portal_config', 'contact'), next, { merge: true });
    } finally {
      setSaving(false);
    }
  }, []);

  return (
    <SiteConfigContext.Provider value={{ contactConfig, updateContactConfig, saving }}>
      {children}
    </SiteConfigContext.Provider>
  );
}

export function useSiteConfig() {
  return useContext(SiteConfigContext);
}
