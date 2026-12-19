import { useEffect, useState } from 'react';
import {
  fetchDocument,
  toDatetimeLocalValue,
  toTimestamp,
  upsertDocument,
} from '../../lib/firestore';

export default function FestConfigTab() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [deadline, setDeadline] = useState('');
  const [mode, setMode] = useState('internal');
  const [googleFormUrl, setGoogleFormUrl] = useState('');
  const [paymentInstructions, setPaymentInstructions] = useState('');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const cfg = await fetchDocument('portal_fest_config', 'config');
        if (cancelled || !cfg) return;
        setRegistrationOpen(Boolean(cfg.registrationOpen));
        setDeadline(toDatetimeLocalValue(cfg.deadline));
        setMode(cfg.mode === 'google' ? 'google' : 'internal');
        setGoogleFormUrl(cfg.googleFormUrl || '');
        setPaymentInstructions(cfg.paymentInstructions || '');
      } catch (err) {
        if (!cancelled) setError(err.message || 'Unable to load fest configuration.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setSavedMsg('');
    setSaving(true);
    try {
      await upsertDocument('portal_fest_config', 'config', {
        registrationOpen,
        deadline: deadline ? toTimestamp(deadline) : null,
        mode,
        googleFormUrl: googleFormUrl.trim(),
        paymentInstructions: paymentInstructions.trim(),
      });
      setSavedMsg('Fest configuration saved.');
    } catch (err) {
      setError(err.message || 'Failed to save fest configuration.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <div className="h-56 rounded-lg bg-surface border border-border animate-pulse" />;
  }

  return (
    <form
      onSubmit={handleSave}
      className="rounded-lg bg-surface border border-border p-5 sm:p-6 space-y-6 max-w-2xl"
    >
      <div>
        <h2 className="text-lg font-semibold text-ink">Tech Fest Registration Config</h2>
        <p className="text-sm text-muted">
          Controls whether /techfest/register accepts responses and switches between the built-in form and Google Forms.
        </p>
      </div>

      {error && (
        <div className="rounded-md bg-danger-bg border border-danger-border p-3.5 text-sm text-danger">
          {error}
        </div>
      )}

      {savedMsg && (
        <div className="rounded-md bg-success-bg border border-success-border p-3.5 text-sm text-success">
          {savedMsg}
        </div>
      )}

      {/* Open / Close toggle */}
      <div className="rounded-md bg-bg border border-border p-4 flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-ink">Registration Status</p>
          <p className="text-xs text-muted">
            When turned off, visitors see a “Registration closed” message.
          </p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={registrationOpen}
          onClick={() => setRegistrationOpen((prev) => !prev)}
          className={`px-4 py-1.5 rounded-md text-xs font-semibold border transition-colors duration-200 ${
            registrationOpen
              ? 'bg-success-bg border-success-border text-success'
              : 'bg-surface border-border text-muted'
          }`}
        >
          {registrationOpen ? 'Open' : 'Closed'}
        </button>
      </div>

      {/* Deadline */}
      <div className="space-y-1.5">
        <label htmlFor="cfg-deadline" className="block text-sm font-medium text-ink">
          Registration Deadline
        </label>
        <input
          id="cfg-deadline"
          type="datetime-local"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          className="w-full rounded-md border border-border bg-bg px-3.5 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <p className="text-xs text-muted">
          Optional. Submissions after this time are automatically blocked.
        </p>
      </div>

      {/* Mode toggle */}
      <div className="space-y-2">
        <p className="text-sm font-medium text-ink">Registration Mode</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label
            className={`flex items-start gap-2.5 rounded-md border p-3.5 cursor-pointer transition-colors duration-200 ${
              mode === 'internal'
                ? 'bg-bg border-accent'
                : 'bg-surface border-border hover:border-accent/60'
            }`}
          >
            <input
              type="radio"
              name="fest-mode"
              value="internal"
              checked={mode === 'internal'}
              onChange={() => setMode('internal')}
              className="mt-1 accent-accent"
            />
            <div>
              <span className="block text-sm font-semibold text-ink">Built-in Form</span>
              <span className="block text-xs text-muted">
                Saves entries directly into Firestore and Registrations tab.
              </span>
            </div>
          </label>

          <label
            className={`flex items-start gap-2.5 rounded-md border p-3.5 cursor-pointer transition-colors duration-200 ${
              mode === 'google'
                ? 'bg-bg border-accent'
                : 'bg-surface border-border hover:border-accent/60'
            }`}
          >
            <input
              type="radio"
              name="fest-mode"
              value="google"
              checked={mode === 'google'}
              onChange={() => setMode('google')}
              className="mt-1 accent-accent"
            />
            <div>
              <span className="block text-sm font-semibold text-ink">Google Form Redirect</span>
              <span className="block text-xs text-muted">
                Shows a button linking out to your Google Form URL.
              </span>
            </div>
          </label>
        </div>
      </div>

      {/* Google Form URL */}
      <div className="space-y-1.5">
        <label htmlFor="cfg-google-url" className="block text-sm font-medium text-ink">
          Google Form URL
        </label>
        <input
          id="cfg-google-url"
          type="url"
          value={googleFormUrl}
          onChange={(e) => setGoogleFormUrl(e.target.value)}
          placeholder="https://docs.google.com/forms/..."
          className="w-full rounded-md border border-border bg-bg px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
        />
      </div>

      {/* Payment instructions */}
      <div className="space-y-1.5">
        <label htmlFor="cfg-payment" className="block text-sm font-medium text-ink">
          Payment Instructions (UPI ID / Note)
        </label>
        <textarea
          id="cfg-payment"
          rows={4}
          value={paymentInstructions}
          onChange={(e) => setPaymentInstructions(e.target.value)}
          placeholder="Example: Pay event fee via UPI to civista@upi and paste the 12-digit UTR below."
          className="w-full rounded-md border border-border bg-bg px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
        />
        <p className="text-xs text-muted">
          Shown on the built-in form when set; students enter their UPI transaction reference.
        </p>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="px-5 py-2.5 rounded-md bg-ink text-surface hover:bg-accent hover:text-ink disabled:opacity-60 text-sm font-semibold rounded-xl transition-colors duration-200"
      >
        {saving ? 'Saving...' : 'Save Configuration'}
      </button>
    </form>
  );
}
