import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { DEFAULT_CONTACT_CONFIG } from '../../lib/constants';
import { useSiteConfig } from '../../lib/siteConfig';

export default function ContactTab() {
  const { contactConfig, updateContactConfig, saving } = useSiteConfig();
  const [form, setForm] = useState(contactConfig);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    setForm(contactConfig);
  }, [contactConfig]);

  function handleChange(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setStatus('');
  }

  async function handleSave(e) {
    e.preventDefault();
    setError('');
    setStatus('');
    try {
      await updateContactConfig({
        email: form.email.trim(),
        phone: form.phone.trim(),
        instagramUrl: form.instagramUrl.trim(),
        youtubeUrl: form.youtubeUrl.trim(),
        linkedinUrl: form.linkedinUrl.trim(),
        websiteUrl: form.websiteUrl.trim(),
      });
      setStatus('Contact details and app icon redirects saved.');
    } catch (err) {
      setError(err.message || 'Unable to save contact & social settings.');
    }
  }

  async function handleReset() {
    setError('');
    setStatus('');
    try {
      setForm(DEFAULT_CONTACT_CONFIG);
      await updateContactConfig(DEFAULT_CONTACT_CONFIG);
      setStatus('Reset contact details and social links to defaults.');
    } catch (err) {
      setError(err.message || 'Unable to reset contact settings.');
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="rounded-lg bg-surface border border-border p-5 sm:p-6 space-y-6 max-w-2xl"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-ink">Contact & App Icon Redirects</h2>
          <p className="text-sm text-muted">
            Updates the email, phone number, and social/app icon buttons displayed on both the topmost yellow bar and bottom footer.
          </p>
        </div>
        <button
          type="button"
          onClick={handleReset}
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-border bg-bg hover:border-accent text-xs font-medium text-ink transition-colors duration-200 shrink-0 self-start"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Defaults</span>
        </button>
      </div>

      {error && (
        <div className="rounded-md bg-danger-bg border border-danger-border p-3.5 text-sm text-danger">
          {error}
        </div>
      )}

      {status && (
        <div className="rounded-md bg-success-bg border border-success-border p-3.5 text-sm text-success">
          {status}
        </div>
      )}

      <div className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="contact-email" className="block text-sm font-medium text-ink">
            Email Address
          </label>
          <input
            id="contact-email"
            type="email"
            value={form.email}
            onChange={(e) => handleChange('email', e.target.value)}
            placeholder="civista@gptcmeenangadi.ac.in"
            className="w-full rounded-md border border-border bg-bg px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="contact-phone" className="block text-sm font-medium text-ink">
            Phone Number
          </label>
          <input
            id="contact-phone"
            type="text"
            value={form.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
            placeholder="+91 4936 248 250"
            className="w-full rounded-md border border-border bg-bg px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
      </div>

      <div className="pt-4 border-t border-border space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-ink">Social & App Icon Redirect URLs</h3>
          <p className="text-xs text-muted">
            Paste the destination URL for each icon button on the top bar and footer. Leave a field blank to hide that icon.
          </p>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="social-instagram" className="block text-sm font-medium text-ink">
            Instagram Redirect URL
          </label>
          <input
            id="social-instagram"
            type="text"
            value={form.instagramUrl}
            onChange={(e) => handleChange('instagramUrl', e.target.value)}
            placeholder="https://www.instagram.com/yourhandle"
            className="w-full rounded-md border border-border bg-bg px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="social-youtube" className="block text-sm font-medium text-ink">
            YouTube Redirect URL
          </label>
          <input
            id="social-youtube"
            type="text"
            value={form.youtubeUrl}
            onChange={(e) => handleChange('youtubeUrl', e.target.value)}
            placeholder="https://www.youtube.com/@yourchannel"
            className="w-full rounded-md border border-border bg-bg px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="social-linkedin" className="block text-sm font-medium text-ink">
            LinkedIn Redirect URL
          </label>
          <input
            id="social-linkedin"
            type="text"
            value={form.linkedinUrl}
            onChange={(e) => handleChange('linkedinUrl', e.target.value)}
            placeholder="https://www.linkedin.com/company/yourpage"
            className="w-full rounded-md border border-border bg-bg px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="social-website" className="block text-sm font-medium text-ink">
            Website / Infosphere Icon Redirect URL
          </label>
          <input
            id="social-website"
            type="text"
            value={form.websiteUrl}
            onChange={(e) => handleChange('websiteUrl', e.target.value)}
            placeholder="https://gptc-mngdi-civilians.vercel.app"
            className="w-full rounded-md border border-border bg-bg px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
          />
        </div>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={saving}
          className="px-5 py-2.5 bg-ink text-surface hover:bg-accent hover:text-ink disabled:opacity-60 text-sm font-semibold rounded-xl transition-colors duration-200"
        >
          {saving ? 'Saving...' : 'Save Contact & Links'}
        </button>
      </div>
    </form>
  );
}
