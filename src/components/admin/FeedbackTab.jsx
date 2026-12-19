import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  fetchUnorderedCollection,
  formatDate,
  toMillis,
} from '../../lib/firestore';

export default function FeedbackTab() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadFeedback() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchUnorderedCollection('portal_feedback');
      const sorted = [...data].sort(
        (a, b) => toMillis(b.createdAt) - toMillis(a.createdAt)
      );
      setItems(sorted);
    } catch (err) {
      setError(err.message || 'Unable to load feedback.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFeedback();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-ink">Feedback Submissions</h2>
          <p className="text-sm text-muted">
            Read-only inbox of anonymous feedback and queries from visitors (newest first).
          </p>
        </div>
        <button
          type="button"
          onClick={loadFeedback}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-border bg-surface hover:border-accent text-sm font-medium text-ink transition-colors duration-200 self-start"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="rounded-md bg-danger-bg border border-danger-border p-3.5 text-sm text-danger">
          {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-24 rounded-lg bg-surface border border-border animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-lg bg-surface border border-border p-8 text-center text-sm text-muted">
          No feedback messages received yet.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <article
              key={item.id}
              className="rounded-lg bg-surface border border-border p-5 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted label-tag">
                <span>{formatDate(item.createdAt, true) || 'Submitted'}</span>
                <span>{item.contact ? `Contact: ${item.contact}` : 'Anonymous'}</span>
              </div>
              <p className="text-sm sm:text-[15px] text-ink whitespace-pre-line">
                {item.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
