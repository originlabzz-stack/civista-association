import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage, isFirebaseConfigured } from './firebase';
import {
  DEPARTMENT_LABS_DEFAULT,
  FEST_EVENTS_DEFAULT,
  FESTS_DEFAULT,
  GALLERY_DEFAULT,
  normalizeImageUrl,
  SAMPLE_RECRUITER_MARQUEE,
  SLIDESHOW_DEFAULT,
  USEFUL_LINKS_DEFAULT,
} from './constants';

const LOCAL_DB_PREFIX = 'civista_webs2_db_';

const LOCAL_SEEDS = {
  portal_labs: DEPARTMENT_LABS_DEFAULT,
  portal_gallery: GALLERY_DEFAULT,
  portal_useful_links: USEFUL_LINKS_DEFAULT,
  portal_slideshow: SLIDESHOW_DEFAULT,
  portal_fests: FESTS_DEFAULT,
  portal_fest_events: FEST_EVENTS_DEFAULT,
  portal_recruiters: SAMPLE_RECRUITER_MARQUEE,
};

function readLocalCollection(collectionName) {
  try {
    const raw = localStorage.getItem(`${LOCAL_DB_PREFIX}${collectionName}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    }
    if (LOCAL_SEEDS[collectionName]) {
      localStorage.setItem(
        `${LOCAL_DB_PREFIX}${collectionName}`,
        JSON.stringify(LOCAL_SEEDS[collectionName])
      );
      return LOCAL_SEEDS[collectionName];
    }
    return [];
  } catch {
    return [];
  }
}

function writeLocalCollection(collectionName, items) {
  try {
    localStorage.setItem(`${LOCAL_DB_PREFIX}${collectionName}`, JSON.stringify(items));
  } catch {
    throw new Error('Unable to save changes to local preview storage.');
  }
}

function normalizeLocalFields(data) {
  const out = {};
  for (const [k, v] of Object.entries(data)) {
    // Replace Firestore serverTimestamp() sentinels with ISO dates for local preview storage
    if (v && typeof v === 'object' && typeof v.toMillis !== 'function' && !Array.isArray(v) && !(v instanceof Date)) {
      if (typeof v.seconds === 'number') {
        out[k] = { seconds: v.seconds, nanoseconds: v.nanoseconds || 0 };
      } else {
        out[k] = new Date().toISOString();
      }
    } else {
      out[k] = v;
    }
  }
  return out;
}

function normalizeDocumentImages(item) {
  if (!item || typeof item !== 'object') return item;
  const out = { ...item };
  if (typeof out.imageUrl === 'string' && out.imageUrl) {
    out.imageUrl = normalizeImageUrl(out.imageUrl);
  }
  if (typeof out.photoUrl === 'string' && out.photoUrl) {
    out.photoUrl = normalizeImageUrl(out.photoUrl);
  }
  if (typeof out.logoUrl === 'string' && out.logoUrl) {
    out.logoUrl = normalizeImageUrl(out.logoUrl);
  }
  return out;
}

/**
 * Queries a collection ordered by `order` ascending.
 * Falls back to an unordered read (with client-side order sorting) if the query fails
 * or if documents lack the `order` field.
 * When Firebase is not configured, falls back to localStorage preview data.
 */
export async function fetchOrderedCollection(collectionName) {
  if (!isFirebaseConfigured || !db) {
    return sortByOrderClient(readLocalCollection(collectionName).map(normalizeDocumentImages));
  }

  const colRef = collection(db, collectionName);
  let docsList = [];

  try {
    const orderedQuery = query(colRef, orderBy('order', 'asc'));
    const snap = await getDocs(orderedQuery);
    docsList = snap.docs.map((d) => ({ id: d.id, ...d.data() }));

    if (docsList.length === 0) {
      // Fallback check in case documents exist without an `order` field
      const fallbackSnap = await getDocs(colRef);
      docsList = fallbackSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
    }
  } catch {
    const fallbackSnap = await getDocs(colRef);
    docsList = fallbackSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  return sortByOrderClient(docsList.map(normalizeDocumentImages));
}

/**
 * Fetches ordered documents and excludes items marked `hidden: true`.
 */
export async function fetchVisibleCollection(collectionName) {
  const items = await fetchOrderedCollection(collectionName);
  return items.filter((item) => !item.hidden);
}

/**
 * Fetches visible items, falling back to `defaults` ONLY when the collection itself
 * has zero documents (so intentionally hiding every entry stays hidden).
 */
export async function fetchVisibleWithDefaults(collectionName, defaults = []) {
  const items = await fetchOrderedCollection(collectionName);
  if (items.length === 0) {
    return defaults;
  }
  return items.filter((item) => !item.hidden);
}

export function sortByOrderClient(items) {
  return [...items].sort((a, b) => {
    const orderA = Number.isFinite(Number(a.order)) ? Number(a.order) : Number.MAX_SAFE_INTEGER;
    const orderB = Number.isFinite(Number(b.order)) ? Number(b.order) : Number.MAX_SAFE_INTEGER;
    if (orderA !== orderB) return orderA - orderB;
    return toMillis(b.createdAt || b.publishedAt) - toMillis(a.createdAt || a.publishedAt);
  });
}

export async function fetchUnorderedCollection(collectionName) {
  if (!isFirebaseConfigured || !db) {
    return readLocalCollection(collectionName).map(normalizeDocumentImages);
  }
  const snap = await getDocs(collection(db, collectionName));
  return snap.docs.map((d) => normalizeDocumentImages({ id: d.id, ...d.data() }));
}

export async function fetchDocument(collectionName, docId) {
  if (!isFirebaseConfigured || !db) {
    const items = readLocalCollection(collectionName);
    const found = items.find((item) => item.id === docId) || null;
    return normalizeDocumentImages(found);
  }
  const snap = await getDoc(doc(db, collectionName, docId));
  if (!snap.exists()) return null;
  return normalizeDocumentImages({ id: snap.id, ...snap.data() });
}

export async function createDocument(collectionName, data) {
  if (!isFirebaseConfigured || !db) {
    const items = readLocalCollection(collectionName);
    const id = `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const nextItem = {
      id,
      ...normalizeLocalFields(data),
      createdAt: new Date().toISOString(),
    };
    writeLocalCollection(collectionName, [nextItem, ...items]);
    return { id };
  }
  return addDoc(collection(db, collectionName), {
    ...data,
    createdAt: serverTimestamp(),
  });
}

export async function upsertDocument(collectionName, docId, data) {
  if (!isFirebaseConfigured || !db) {
    const items = readLocalCollection(collectionName);
    const idx = items.findIndex((item) => item.id === docId);
    const normalized = normalizeLocalFields(data);
    if (idx >= 0) {
      items[idx] = { ...items[idx], ...normalized, id: docId };
    } else {
      items.push({ id: docId, ...normalized });
    }
    writeLocalCollection(collectionName, items);
    return;
  }
  return setDoc(doc(db, collectionName, docId), data, { merge: true });
}

export async function patchDocument(collectionName, docId, data) {
  if (!isFirebaseConfigured || !db) {
    const items = readLocalCollection(collectionName);
    const next = items.map((item) =>
      item.id === docId ? { ...item, ...normalizeLocalFields(data) } : item
    );
    writeLocalCollection(collectionName, next);
    return;
  }
  return updateDoc(doc(db, collectionName, docId), data);
}

export async function removeDocument(collectionName, docId) {
  if (!isFirebaseConfigured || !db) {
    const items = readLocalCollection(collectionName);
    writeLocalCollection(
      collectionName,
      items.filter((item) => item.id !== docId)
    );
    return;
  }
  return deleteDoc(doc(db, collectionName, docId));
}

export async function uploadPortalImage(collectionName, file) {
  if (!file) {
    throw new Error('No file selected.');
  }
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP, etc.).');
  }
  const maxBytes = 8 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error('Image must be smaller than 8 MB.');
  }

  // Local preview mode fallback only when Firebase Storage is not configured
  if (!isFirebaseConfigured || !storage) {
    if (file.size > 1.5 * 1024 * 1024) {
      throw new Error('In temporary local mode, preview images must be smaller than 1.5 MB.');
    }
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Failed to read image file.'));
      reader.readAsDataURL(file);
    });
  }

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `portal/${collectionName}/${Date.now()}-${safeName}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
}

export function toMillis(value) {
  if (!value) return 0;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (typeof value.seconds === 'number') return value.seconds * 1000;
  if (value instanceof Date) return value.getTime();
  const parsed = Date.parse(value);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function toTimestamp(dateInput) {
  if (!dateInput) return null;
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(date.getTime())) return null;
  return Timestamp.fromDate(date);
}

export function formatDate(value, withTime = false) {
  const ms = toMillis(value);
  if (!ms) return '';
  const date = new Date(ms);
  const options = withTime
    ? { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { day: 'numeric', month: 'short', year: 'numeric' };
  return date.toLocaleDateString('en-IN', options);
}

export function toDatetimeLocalValue(value) {
  const ms = toMillis(value);
  if (!ms) return '';
  const d = new Date(ms);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function isNoticeActive(notice, nowMs = Date.now()) {
  if (!notice) return false;
  if (!notice.expiresAt) return true;
  const expMs = toMillis(notice.expiresAt);
  if (!expMs) return true;
  return expMs > nowMs;
}
