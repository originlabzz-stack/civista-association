import { Eye, EyeOff, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { DEFAULT_VISIBILITY } from '../../lib/constants';
import { useVisibility } from '../../lib/visibility';

const PAGE_CONTROLS = [
  { key: 'labs', label: 'Civil Laboratories (/labs)' },
  { key: 'techfest', label: 'Tech Fest & Registration (/techfest)' },
  { key: 'gallery', label: 'Gallery (/gallery)' },
  { key: 'notices', label: 'Notices (/notices)' },
  { key: 'about', label: 'About Us (/about)' },
  { key: 'committee', label: 'Association → Office Bearers (/committee)' },
  { key: 'faculty', label: 'Association → Faculty (/faculty)' },
  { key: 'lensfed', label: 'Association → LENSFED Chapter (/lensfed)' },
  { key: 'recruiters', label: 'Association → Recruiters (/recruiters)' },
  { key: 'links', label: 'Association → Useful Links (/links)' },
  { key: 'feedback', label: 'Association → Feedback (/feedback)' },
];

const HOME_SECTION_CONTROLS = [
  { key: 'topBar', label: 'Header → Top Yellow Contact & Social Bar' },
  { key: 'slideshow', label: 'Home → Hero Auto-Slider' },
  { key: 'logosQuote', label: 'Home → College & CIVISTA Logos + 1983 Quote' },
  { key: 'civilLabs', label: 'Home → Civil Labs Showcase Grid' },
  { key: 'homeAbout', label: 'Home → About Us Redirect Band' },
  { key: 'mascot', label: 'Sitewide → Floating Engineer Beaver Mascot' },
  { key: 'infosphere', label: 'External → Civista Infosphere Links' },
];

function ToggleRow({ label, visible, onToggle, disabled }) {
  return (
    <div className="p-4 flex items-center justify-between gap-4">
      <span className={`text-sm font-medium ${visible ? 'text-ink' : 'text-muted line-through'}`}>
        {label}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={visible}
        disabled={disabled}
        onClick={onToggle}
        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-medium border transition-colors duration-200 shrink-0 ${
          visible
            ? 'bg-success-bg border-success-border text-success'
            : 'bg-bg border-border text-muted hover:border-accent'
        }`}
      >
        {visible ? (
          <>
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Shown</span>
          </>
        ) : (
          <>
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Hidden</span>
          </>
        )}
      </button>
    </div>
  );
}

export default function VisibilityTab() {
  const { visibility, updateVisibility, saving } = useVisibility();
  const [error, setError] = useState('');

  async function togglePage(key) {
    setError('');
    try {
      await updateVisibility((prev) => ({
        ...prev,
        pages: {
          ...prev.pages,
          [key]: !prev.pages[key],
        },
      }));
    } catch (err) {
      setError(err.message || 'Unable to save visibility setting.');
    }
  }

  async function toggleHomeSection(key) {
    setError('');
    try {
      await updateVisibility((prev) => ({
        ...prev,
        homeSections: {
          ...prev.homeSections,
          [key]: !prev.homeSections[key],
        },
      }));
    } catch (err) {
      setError(err.message || 'Unable to save visibility setting.');
    }
  }

  async function toggleSampleRecruiters() {
    setError('');
    try {
      await updateVisibility((prev) => ({
        ...prev,
        showSampleRecruiters: !prev.showSampleRecruiters,
      }));
    } catch (err) {
      setError(err.message || 'Unable to update sample recruiter toggle.');
    }
  }

  async function resetAllVisible() {
    setError('');
    try {
      await updateVisibility(DEFAULT_VISIBILITY);
    } catch (err) {
      setError(err.message || 'Unable to reset visibility settings.');
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-ink">Show & Hide Sections</h2>
          <p className="text-sm text-muted">
            Hide any page or Home section without deleting its data. Navigation links, footer columns, and grid cards automatically rearrange to fill the remaining options cleanly.
          </p>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={resetAllVisible}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-border bg-surface hover:border-accent text-xs font-medium text-ink transition-colors duration-200 shrink-0 self-start"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Show All</span>
        </button>
      </div>

      {error && (
        <div className="rounded-md bg-danger-bg border border-danger-border p-3.5 text-sm text-danger">
          {error}
        </div>
      )}

      {/* Sample / Fake Recruiter Strip toggle */}
      <div className="rounded-lg bg-surface border border-border overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-bg">
          <h3 className="text-xs font-semibold text-accent-deep">
            Recruiter marquee fallback
          </h3>
        </div>
        <ToggleRow
          label="Show Sample / Placeholder Companies when real recruiters list is empty"
          visible={visibility.showSampleRecruiters}
          onToggle={toggleSampleRecruiters}
          disabled={saving}
        />
      </div>

      {/* Pages & Navigation Visibility */}
      <div className="rounded-lg bg-surface border border-border overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-bg">
          <h3 className="text-xs font-semibold text-accent-deep">
            Pages and navigation links
          </h3>
        </div>
        <div className="divide-y divide-border">
          {PAGE_CONTROLS.map((ctrl) => (
            <ToggleRow
              key={ctrl.key}
              label={ctrl.label}
              visible={visibility.pages[ctrl.key] !== false}
              onToggle={() => togglePage(ctrl.key)}
              disabled={saving}
            />
          ))}
        </div>
      </div>

      {/* Home Page Sections Visibility */}
      <div className="rounded-lg bg-surface border border-border overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-bg">
          <h3 className="text-xs font-semibold text-accent-deep">
            Home & header sections
          </h3>
        </div>
        <div className="divide-y divide-border">
          {HOME_SECTION_CONTROLS.map((ctrl) => (
            <ToggleRow
              key={ctrl.key}
              label={ctrl.label}
              visible={visibility.homeSections[ctrl.key] !== false}
              onToggle={() => toggleHomeSection(ctrl.key)}
              disabled={saving}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
