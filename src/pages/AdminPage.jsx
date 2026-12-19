import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { LogOut, ShieldAlert, Lock, Info } from 'lucide-react';
import { auth, isFirebaseConfigured } from '../lib/firebase';
import { ADMIN_EMAILS, TEMP_ADMIN_PASSCODE } from '../lib/constants';
import { PageHeader } from '../components/Layout';
import CollectionEditor from '../components/admin/CollectionEditor';
import { COLLECTION_SCHEMAS } from '../components/admin/collectionSchemas';
import RegistrationsTab from '../components/admin/RegistrationsTab';
import FestConfigTab from '../components/admin/FestConfigTab';
import FeedbackTab from '../components/admin/FeedbackTab';
import VisibilityTab from '../components/admin/VisibilityTab';
import ContactTab from '../components/admin/ContactTab';

const TEMP_SESSION_KEY = 'civista_temp_admin_email';

const TABS = [
  { id: 'slideshow', label: 'Slideshow' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'notices', label: 'Notices' },
  { id: 'committee', label: 'Committee' },
  { id: 'faculty', label: 'Faculty' },
  { id: 'labs', label: 'Labs' },
  { id: 'fests', label: 'Tech Fest' },
  { id: 'festEvents', label: 'Tech Fest Events' },
  { id: 'recruiters', label: 'Recruiters' },
  { id: 'links', label: 'Useful Links' },
  { id: 'registrations', label: 'Registrations' },
  { id: 'festConfig', label: 'Fest Config' },
  { id: 'feedback', label: 'Feedback' },
  { id: 'visibility', label: 'Visibility' },
  { id: 'contact', label: 'Contact & Social' },
];

function isEmailAuthorized(email) {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return ADMIN_EMAILS.some((allowed) => allowed.trim().toLowerCase() === normalized);
}

function readTempSessionEmail() {
  try {
    return sessionStorage.getItem(TEMP_SESSION_KEY) || '';
  } catch {
    return '';
  }
}

export default function AdminPage() {
  const [user, setUser] = useState(() => {
    if (!isFirebaseConfigured) {
      const tempEmail = readTempSessionEmail();
      return tempEmail ? { email: tempEmail, isTempSession: true } : null;
    }
    return null;
  });
  const [authLoading, setAuthLoading] = useState(isFirebaseConfigured);
  const [activeTab, setActiveTab] = useState('slideshow');

  const [email, setEmail] = useState(!isFirebaseConfigured ? ADMIN_EMAILS[0] || '' : '');
  const [password, setPassword] = useState('');
  const [signInError, setSignInError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthLoading(false);
      return undefined;
    }
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  async function handleSignIn(e) {
    e.preventDefault();
    setSignInError('');

    // Temporary local preview login mechanism (active ONLY when Firebase .env.local is not configured)
    if (!isFirebaseConfigured || !auth) {
      const trimmedEmail = email.trim();
      if (!trimmedEmail) {
        setSignInError('Please enter an admin email address.');
        return;
      }
      if (password !== TEMP_ADMIN_PASSCODE) {
        setSignInError(`Invalid temporary passcode. Use "${TEMP_ADMIN_PASSCODE}" for local preview.`);
        return;
      }
      try {
        sessionStorage.setItem(TEMP_SESSION_KEY, trimmedEmail);
      } catch {
        // Ignore sessionStorage errors
      }
      setUser({ email: trimmedEmail, isTempSession: true });
      setPassword('');
      return;
    }

    setSigningIn(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword('');
    } catch (err) {
      setSignInError(err.message || 'Invalid email or password.');
    } finally {
      setSigningIn(false);
    }
  }

  async function handleSignOut() {
    if (!isFirebaseConfigured || !auth) {
      try {
        sessionStorage.removeItem(TEMP_SESSION_KEY);
      } catch {
        // Ignore
      }
      setUser(null);
      return;
    }
    await signOut(auth);
  }

  if (authLoading) {
    return (
      <div>
        <PageHeader eyebrow="Portal Management" title="Admin Panel" />
        <div className="max-w-md mx-auto px-4 sm:px-6 py-12">
          <div className="h-48 rounded-lg bg-surface border border-border animate-pulse" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div>
        <PageHeader
          eyebrow="Portal Management"
          title="Admin Sign In"
          subtitle={
            isFirebaseConfigured
              ? 'Sign in with an authorised committee or faculty coordinator account.'
              : 'Temporary local preview sign-in (Firebase environment variables not configured yet).'
          }
        />
        <div className="max-w-md mx-auto px-4 sm:px-6 py-10 space-y-4">
          {!isFirebaseConfigured && (
            <div className="rounded-lg bg-warning-bg border border-warning-border p-4 text-xs sm:text-sm text-ink space-y-1.5">
              <p className="font-semibold text-warning flex items-center gap-1.5">
                <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Temporary Local Login Active</span>
              </p>
              <p className="text-muted">
                Firebase <code className="px-1 py-0.5 rounded bg-surface border border-border">.env.local</code> keys are not configured yet. Sign in with:
              </p>
              <p className="text-ink label-tag text-xs">
                Email: <strong>{ADMIN_EMAILS[0]}</strong> · Passcode:{' '}
                <strong>{TEMP_ADMIN_PASSCODE}</strong>
              </p>
              <p className="text-xs text-muted">
                Edits made in temporary mode save to browser storage. Adding <code className="px-1 py-0.5 rounded bg-surface border border-border">VITE_FIREBASE_*</code> automatically switches to real Firebase Auth.
              </p>
            </div>
          )}

          <form
            onSubmit={handleSignIn}
            className="rounded-lg bg-surface border border-border p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-ink pb-2 border-b border-border">
              <Lock className="h-4 w-4 text-accent-deep" aria-hidden="true" />
              <h2 className="text-base font-semibold">
                {isFirebaseConfigured ? 'Coordinator Login' : 'Temporary Admin Login'}
              </h2>
            </div>

            {signInError && (
              <div className="rounded-md bg-danger-bg border border-danger-border p-3 text-sm text-danger">
                {signInError}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="block text-sm font-medium text-ink">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@gptcmeenangadi.ac.in"
                className="w-full rounded-md border border-border bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="block text-sm font-medium text-ink">
                {isFirebaseConfigured ? 'Password' : 'Temporary Passcode'}
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isFirebaseConfigured ? 'Enter your password' : `Enter ${TEMP_ADMIN_PASSCODE}`}
                className="w-full rounded-md border border-border bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <button
              type="submit"
              disabled={signingIn}
              className="w-full px-4 py-2.5 bg-ink text-surface hover:bg-accent hover:text-ink disabled:opacity-60 text-sm font-semibold rounded-xl transition-colors duration-200"
            >
              {signingIn ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!isEmailAuthorized(user.email)) {
    return (
      <div>
        <PageHeader eyebrow="Access Denied" title="Admin Panel" />
        <div className="max-w-md mx-auto px-4 sm:px-6 py-12">
          <div className="rounded-lg bg-surface border border-border p-6 text-center space-y-4">
            <div className="h-12 w-12 rounded-full bg-danger-bg border border-danger-border text-danger flex items-center justify-center mx-auto">
              <ShieldAlert className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="text-xl font-semibold text-ink">Not authorised</h2>
            <p className="text-sm text-muted">
              The account <strong className="text-ink break-all">{user.email}</strong> is not listed in{' '}
              <code className="px-1 py-0.5 rounded bg-bg border border-border text-xs">
                ADMIN_EMAILS
              </code>
              .
            </p>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-border bg-bg hover:border-accent text-sm font-medium text-ink transition-colors duration-200"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        eyebrow="Portal Management"
        title="CIVISTA Admin Panel"
        subtitle={
          user.isTempSession
            ? `Signed in via temporary local preview as ${user.email}`
            : `Signed in as ${user.email}`
        }
        action={
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md border border-border bg-bg hover:border-accent text-sm font-medium text-ink transition-colors duration-200"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        {user.isTempSession && (
          <div className="rounded-md bg-warning-bg border border-warning-border px-4 py-3 text-xs sm:text-sm text-ink flex items-center gap-2">
            <Info className="h-4 w-4 text-warning shrink-0" aria-hidden="true" />
            <span>
              <strong>Temporary Local Mode:</strong> Changes save to your browser’s local storage until Firebase <code className="px-1 py-0.5 rounded bg-surface border border-border">.env.local</code> is configured.
            </span>
          </div>
        )}

        {/* Tabs */}
        <div
          className="flex flex-wrap gap-1.5 pb-4 border-b border-border"
          role="tablist"
          aria-label="Admin sections"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium border transition-colors duration-200 ${
                  active
                    ? 'bg-accent text-accent-ink border-accent'
                    : 'bg-surface text-ink border-border hover:border-accent'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab content */}
        <div>
          {COLLECTION_SCHEMAS[activeTab] ? (
            <CollectionEditor schema={COLLECTION_SCHEMAS[activeTab]} />
          ) : activeTab === 'registrations' ? (
            <RegistrationsTab />
          ) : activeTab === 'festConfig' ? (
            <FestConfigTab />
          ) : activeTab === 'feedback' ? (
            <FeedbackTab />
          ) : activeTab === 'visibility' ? (
            <VisibilityTab />
          ) : (
            <ContactTab />
          )}
        </div>
      </div>
    </div>
  );
}
