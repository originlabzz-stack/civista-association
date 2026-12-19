import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { PageHeader } from '../components/Layout';
import { createDocument } from '../lib/firestore';

export default function FeedbackPage() {
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    const trimmedMessage = message.trim();
    if (!trimmedMessage) {
      setError('Please enter your feedback message before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      await createDocument('portal_feedback', {
        message: trimmedMessage,
        contact: contact.trim(),
      });
      setMessage('');
      setContact('');
      setSubmitted(true);
    } catch (err) {
      setError(err.message || 'Failed to submit feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Suggestions & Queries"
        title="Feedback"
        subtitle="Share anonymous suggestions, workshop requests, or comments directly with the CIVISTA executive committee."
      />

      <section className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
        {submitted ? (
          <div className="rounded-2xl bg-surface border border-border shadow-soft p-8 text-center space-y-4">
            <div className="h-12 w-12 rounded-full bg-success-bg border border-success-border text-success flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <h2 className="text-xl font-medium text-ink">Thank you for your feedback</h2>
            <p className="text-sm sm:text-base text-muted">
              Your response has been recorded for the CIVISTA committee to review.
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="inline-flex items-center h-10 px-4 rounded-lg border border-border bg-bg hover:border-accent text-sm font-medium text-ink transition-colors duration-150"
            >
              Send another response
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl bg-surface border border-border shadow-soft p-6 sm:p-8 space-y-5"
          >
            {error && (
              <div className="rounded-md bg-danger-bg border border-danger-border p-3.5 text-sm text-danger">
                {error}
              </div>
            )}

            <div className="space-y-1.5">
              <label htmlFor="feedback-message" className="block text-sm font-medium text-ink">
                Message <span className="text-danger">*</span>
              </label>
              <textarea
                id="feedback-message"
                rows={5}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write your suggestion, question, or feedback..."
                className="w-full rounded-md border border-border bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="feedback-contact" className="block text-sm font-medium text-ink">
                Contact <span className="text-muted font-normal">(Optional)</span>
              </label>
              <input
                id="feedback-contact"
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Name, email, or phone if you would like a reply"
                className="w-full rounded-md border border-border bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
              />
              <p className="text-xs text-muted">
                Leave blank to submit completely anonymously.
              </p>
            </div>

            <div className="pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center justify-center h-11 px-6 rounded-xl bg-ink text-surface hover:bg-accent hover:text-ink disabled:opacity-60 text-sm font-semibold transition-colors duration-200"
              >
                {submitting ? 'Submitting...' : 'Submit Feedback'}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
