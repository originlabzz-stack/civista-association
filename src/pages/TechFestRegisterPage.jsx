import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ExternalLink, Lock, AlertTriangle } from 'lucide-react';
import { PageHeader } from '../components/Layout';
import { ListSkeleton } from '../components/Skeleton';
import {
  COLLEGE_NAME,
  FEST_EVENTS_DEFAULT,
  FEST_NAME,
  KNOWN_COLLEGES,
  YEAR_SEMESTER_OPTIONS,
} from '../lib/constants';
import {
  createDocument,
  fetchDocument,
  fetchVisibleWithDefaults,
  formatDate,
  toMillis,
} from '../lib/firestore';

const RATE_LIMIT_KEY = 'civista_fest_last_reg_ts';
const RATE_LIMIT_MS = 10 * 60 * 1000;

function checkIsClosed(cfg) {
  if (!cfg || !cfg.registrationOpen) return true;
  const deadlineMs = toMillis(cfg.deadline);
  if (deadlineMs > 0 && Date.now() > deadlineMs) return true;
  return false;
}

export default function TechFestRegisterPage() {
  const [config, setConfig] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  // Form state
  const [name, setName] = useState('');
  const [collegeChoice, setCollegeChoice] = useState('');
  const [otherCollege, setOtherCollege] = useState('');
  const [department, setDepartment] = useState('Civil Engineering');
  const [year, setYear] = useState('');
  const [registerNo, setRegisterNo] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedEvents, setSelectedEvents] = useState([]);
  const [teamName, setTeamName] = useState('');
  const [teamSize, setTeamSize] = useState('');
  const [paymentRef, setPaymentRef] = useState('');
  const [declaration, setDeclaration] = useState(false);
  const [websiteTrap, setWebsiteTrap] = useState(''); // Honeypot

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setLoadError('');
      try {
        const [cfg, evts] = await Promise.all([
          fetchDocument('portal_fest_config', 'config'),
          fetchVisibleWithDefaults('portal_fest_events', FEST_EVENTS_DEFAULT),
        ]);
        if (cancelled) return;
        setConfig(cfg);
        setEvents(evts);
      } catch (err) {
        if (!cancelled) setLoadError(err.message || 'Failed to load registration details.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const isClosed = checkIsClosed(config);
  const mode = config?.mode === 'google' ? 'google' : 'internal';
  const deadlineMs = toMillis(config?.deadline);

  const selectedEventObjects = useMemo(
    () => events.filter((ev) => selectedEvents.includes(ev.name)),
    [events, selectedEvents]
  );

  const hasTeamEvent = useMemo(
    () => selectedEventObjects.some((ev) => ev.type === 'team'),
    [selectedEventObjects]
  );

  const totalFee = useMemo(
    () => selectedEventObjects.reduce((sum, ev) => sum + (Number(ev.fee) || 0), 0),
    [selectedEventObjects]
  );

  const anyConfiguredFee = useMemo(
    () => events.some((ev) => Number(ev.fee) > 0),
    [events]
  );

  const hasPaymentInstructions = Boolean(config?.paymentInstructions?.trim());
  const requirePaymentRef = hasPaymentInstructions && (totalFee > 0 || anyConfiguredFee);

  function toggleEvent(eventName) {
    setSelectedEvents((prev) =>
      prev.includes(eventName)
        ? prev.filter((item) => item !== eventName)
        : [...prev, eventName]
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    // Honeypot check: silently drop bot submissions
    if (websiteTrap.trim() !== '') {
      setConfirmation({
        refCode: 'SUBMIT',
        events: selectedEvents,
      });
      return;
    }

    // Rate-limit check (1 submission per 10 mins per device)
    try {
      const lastTs = Number(localStorage.getItem(RATE_LIMIT_KEY) || 0);
      if (lastTs && Date.now() - lastTs < RATE_LIMIT_MS) {
        const minsLeft = Math.ceil((RATE_LIMIT_MS - (Date.now() - lastTs)) / 60000);
        setFormError(
          `A registration was recently submitted from this device. Please wait ${minsLeft} minute${
            minsLeft === 1 ? '' : 's'
          } before submitting another entry.`
        );
        return;
      }
    } catch {
      // Ignore storage access errors
    }

    const finalCollege =
      collegeChoice === 'Other' ? otherCollege.trim() : collegeChoice.trim();

    if (!name.trim()) {
      setFormError('Participant name is required.');
      return;
    }
    if (!finalCollege) {
      setFormError('Please select or enter your college name.');
      return;
    }
    if (!department.trim()) {
      setFormError('Department is required.');
      return;
    }
    if (!year.trim()) {
      setFormError('Year / Semester is required.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (!phone.trim() || phone.replace(/\D/g, '').length < 10) {
      setFormError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (selectedEvents.length === 0) {
      setFormError('Please select at least one event.');
      return;
    }
    if (hasTeamEvent) {
      if (!teamName.trim()) {
        setFormError('Team name is required for team events.');
        return;
      }
      const parsedSize = Number(teamSize);
      if (!Number.isFinite(parsedSize) || parsedSize < 2) {
        setFormError('Please enter a valid team size (at least 2) for team events.');
        return;
      }
    }
    if (requirePaymentRef && !paymentRef.trim()) {
      setFormError('Please enter your UPI / transaction payment reference.');
      return;
    }
    if (!declaration) {
      setFormError('Please confirm the declaration checkbox to continue.');
      return;
    }

    setSubmitting(true);
    try {
      // Re-verify live config right before writing
      const freshConfig = await fetchDocument('portal_fest_config', 'config');
      if (checkIsClosed(freshConfig)) {
        setConfig(freshConfig);
        setFormError('Registration closed. Submissions are no longer accepted.');
        return;
      }

      const payload = {
        name: name.trim(),
        college: finalCollege,
        department: department.trim(),
        year: year.trim(),
        registerNo: registerNo.trim(),
        email: email.trim(),
        phone: phone.trim(),
        events: selectedEvents,
        teamName: hasTeamEvent ? teamName.trim() : '',
        teamSize: hasTeamEvent ? Number(teamSize) : 1,
        paymentRef: paymentRef.trim(),
        status: 'pending',
      };

      const docRef = await createDocument('portal_registrations', payload);

      try {
        localStorage.setItem(RATE_LIMIT_KEY, String(Date.now()));
      } catch {
        // Ignore storage errors
      }

      setConfirmation({
        refCode: docRef.id.slice(-6).toUpperCase(),
        events: selectedEvents,
      });
    } catch (err) {
      setFormError(err.message || 'Unable to complete registration. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow={`CIVISTA · ${COLLEGE_NAME}`}
        title={`${FEST_NAME} Tech Fest Registration`}
        subtitle="Inter-polytechnic civil engineering competitions, technical events, and workshops hosted at Meenangadi, Wayanad."
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
        {/* Intro paragraph for external visitors */}
        <div className="rounded-2xl bg-surface border border-border shadow-soft p-6 space-y-2">
          <p className="text-sm sm:text-base text-ink">
            Welcome to <strong>{FEST_NAME}</strong>, the annual technical festival organized by{' '}
            <strong>CIVISTA</strong> (the Civil Engineering Association of {COLLEGE_NAME}, Kerala). Students from polytechnic and engineering colleges across Kerala are invited to participate in individual and team civil engineering competitions.
          </p>
          {deadlineMs > 0 && !isClosed && (
            <p className="text-xs text-muted font-mono tabular-nums">
              Registration deadline: {formatDate(deadlineMs, true)}
            </p>
          )}
        </div>

        {loadError && (
          <div className="rounded-lg bg-danger-bg border border-danger-border p-4 text-sm text-danger">
            {loadError}
          </div>
        )}

        {loading ? (
          <ListSkeleton count={4} />
        ) : confirmation ? (
          /* Confirmation Screen */
          <div className="rounded-lg bg-surface border border-border p-6 sm:p-8 text-center space-y-5">
            <div className="h-12 w-12 rounded-full bg-success-bg border border-success-border text-success flex items-center justify-center mx-auto">
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-accent-deep">
                Registration received
              </p>
              <h2 className="text-2xl font-medium text-ink">You are registered for {FEST_NAME}</h2>
            </div>

            <div className="inline-block rounded-lg bg-bg border border-border px-5 py-3">
              <p className="text-xs text-muted">
                Reference code
              </p>
              <p className="text-xl font-medium text-ink tracking-widest font-mono tabular-nums mt-0.5">
                {confirmation.refCode}
              </p>
            </div>

            <div className="text-left rounded-lg bg-bg border border-border p-4 space-y-2">
              <p className="text-xs font-medium text-muted">
                Selected events
              </p>
              <ul className="list-disc list-inside text-sm text-ink space-y-1">
                {confirmation.events.map((ev) => (
                  <li key={ev}>{ev}</li>
                ))}
              </ul>
            </div>

            <p className="text-sm text-muted">
              Please keep your reference code handy. The {FEST_NAME} organizing committee will verify your submission and contact you with event reporting details.
            </p>

            <div className="pt-2">
              <Link
                to="/techfest"
                className="inline-flex items-center px-4 py-2 rounded-md border border-border bg-bg hover:border-accent text-sm font-medium text-ink transition-colors duration-200"
              >
                Back to Tech Fest page
              </Link>
            </div>
          </div>
        ) : isClosed ? (
          /* Closed state */
          <div className="rounded-2xl bg-surface border border-border shadow-soft p-8 text-center space-y-3">
            <div className="h-12 w-12 rounded-full bg-warning-bg border border-warning-border text-warning flex items-center justify-center mx-auto">
              <Lock className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
            </div>
            <h2 className="text-xl font-medium text-ink">Registration closed</h2>
            <p className="text-sm text-muted max-w-md mx-auto">
              {deadlineMs > 0 && Date.now() > deadlineMs
                ? `The registration deadline (${formatDate(deadlineMs, true)}) has passed.`
                : `Online registration for ${FEST_NAME} is currently closed. Check back later or contact the department coordinator for details.`}
            </p>
            <div className="pt-2">
              <Link
                to="/techfest"
                className="inline-flex items-center h-10 px-4 rounded-lg border border-border bg-bg hover:border-accent text-sm font-medium text-ink transition-colors duration-150"
              >
                View Tech Fest archive
              </Link>
            </div>
          </div>
        ) : mode === 'google' ? (
          /* Google Form Redirect Mode */
          <div className="rounded-2xl bg-surface border border-border shadow-soft p-6 sm:p-8 space-y-5 text-center">
            <h2 className="text-xl font-medium text-ink">
              External registration form
            </h2>
            <p className="text-sm sm:text-base text-muted max-w-lg mx-auto">
              Registration for the current edition of {FEST_NAME} is handled via our official Google Form. Click below to open the registration form.
            </p>
            {config?.googleFormUrl ? (
              <a
                href={config.googleFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-11 px-6 rounded-lg bg-ink text-surface hover:bg-accent hover:text-ink text-sm font-semibold rounded-xl transition-colors duration-150"
              >
                <span>Register via Google Form</span>
                <ExternalLink className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </a>
            ) : (
              <p className="text-sm text-warning inline-flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                <span>Google Form URL has not been configured yet.</span>
              </p>
            )}
          </div>
        ) : (
          /* Internal Built-in Form Mode */
          <form
            onSubmit={handleSubmit}
            noValidate
            className="relative rounded-2xl bg-surface border border-border shadow-soft border-t-4 border-t-accent p-6 sm:p-8 space-y-6"
          >
            {/* Honeypot field hidden offscreen */}
            <div
              aria-hidden="true"
              style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', overflow: 'hidden' }}
            >
              <label htmlFor="reg-website">Website</label>
              <input
                id="reg-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={websiteTrap}
                onChange={(e) => setWebsiteTrap(e.target.value)}
              />
            </div>

            {formError && (
              <div className="rounded-md bg-danger-bg border border-danger-border p-3.5 text-sm text-danger">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="reg-name" className="block text-sm font-medium text-ink">
                  Participant Name <span className="text-danger">*</span>
                </label>
                <input
                  id="reg-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name as on college ID"
                  className="w-full rounded-md border border-border bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="reg-college" className="block text-sm font-medium text-ink">
                  College Name <span className="text-danger">*</span>
                </label>
                <select
                  id="reg-college"
                  required
                  value={collegeChoice}
                  onChange={(e) => setCollegeChoice(e.target.value)}
                  className="w-full rounded-md border border-border bg-bg px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <option value="">Select your college</option>
                  {KNOWN_COLLEGES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {collegeChoice === 'Other' && (
                <div className="sm:col-span-2 space-y-1.5">
                  <label htmlFor="reg-college-other" className="block text-sm font-medium text-ink">
                    Enter College Name <span className="text-danger">*</span>
                  </label>
                  <input
                    id="reg-college-other"
                    type="text"
                    required
                    value={otherCollege}
                    onChange={(e) => setOtherCollege(e.target.value)}
                    placeholder="Full name of your polytechnic or college"
                    className="w-full rounded-md border border-border bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="reg-dept" className="block text-sm font-medium text-ink">
                  Department <span className="text-danger">*</span>
                </label>
                <input
                  id="reg-dept"
                  type="text"
                  required
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g., Civil Engineering"
                  className="w-full rounded-md border border-border bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-year" className="block text-sm font-medium text-ink">
                  Year / Semester <span className="text-danger">*</span>
                </label>
                <select
                  id="reg-year"
                  required
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="w-full rounded-md border border-border bg-bg px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                >
                  <option value="">Select year / semester</option>
                  {YEAR_SEMESTER_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-no" className="block text-sm font-medium text-ink">
                  Register No. / Roll No.{' '}
                  <span className="text-muted font-normal">(Optional)</span>
                </label>
                <input
                  id="reg-no"
                  type="text"
                  value={registerNo}
                  onChange={(e) => setRegisterNo(e.target.value)}
                  placeholder="Optional for external participants"
                  className="w-full rounded-md border border-border bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="reg-phone" className="block text-sm font-medium text-ink">
                  Phone Number <span className="text-danger">*</span>
                </label>
                <input
                  id="reg-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit WhatsApp / mobile number"
                  className="w-full rounded-md border border-border bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              <div className="sm:col-span-2 space-y-1.5">
                <label htmlFor="reg-email" className="block text-sm font-medium text-ink">
                  Email Address <span className="text-danger">*</span>
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="participant@example.com"
                  className="w-full rounded-md border border-border bg-bg px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
            </div>

            {/* Event selection */}
            <div className="space-y-2.5 pt-2 border-t border-border">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block text-sm font-medium text-ink">
                  Select Events <span className="text-danger">*</span>
                </label>
                {selectedEvents.length > 0 && (
                  <span className="text-xs font-medium text-accent-deep label-tag">
                    {selectedEvents.length} selected · Total Fee: ₹{totalFee}
                  </span>
                )}
              </div>

              {events.length === 0 ? (
                <p className="text-sm text-muted rounded-md bg-bg border border-border p-4">
                  No events have been configured yet. Please check back later.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {events.map((ev) => {
                    const checked = selectedEvents.includes(ev.name);
                    const feeNum = Number(ev.fee) || 0;
                    return (
                      <label
                        key={ev.id}
                        className={`flex items-start gap-3 rounded-md border p-3.5 cursor-pointer transition-colors duration-200 ${
                          checked
                            ? 'bg-bg border-accent'
                            : 'bg-surface border-border hover:border-accent/60'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleEvent(ev.name)}
                          className="mt-1 h-4 w-4 rounded border-border accent-accent"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-ink">{ev.name}</span>
                            <div className="flex items-center gap-2 text-xs label-tag">
                              <span className="px-2 py-0.5 rounded bg-bg border border-border text-muted capitalize">
                                {ev.type || 'individual'}
                              </span>
                              <span className="font-semibold text-ink">
                                {feeNum > 0 ? `₹${feeNum}` : 'Free'}
                              </span>
                            </div>
                          </div>
                          {ev.description && (
                            <p className="mt-1 text-xs text-muted">{ev.description}</p>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Conditional Team Details */}
            {hasTeamEvent && (
              <div className="rounded-lg bg-bg border border-border p-4 space-y-4">
                <p className="text-xs font-medium text-accent-deep">
                  Team details (required for team events)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="reg-team-name" className="block text-sm font-medium text-ink">
                      Team Name <span className="text-danger">*</span>
                    </label>
                    <input
                      id="reg-team-name"
                      type="text"
                      required
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      placeholder="e.g., Team Truss"
                      className="w-full rounded-md border border-border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label htmlFor="reg-team-size" className="block text-sm font-medium text-ink">
                      Team Size <span className="text-danger">*</span>
                    </label>
                    <input
                      id="reg-team-size"
                      type="number"
                      min={2}
                      max={15}
                      required
                      value={teamSize}
                      onChange={(e) => setTeamSize(e.target.value)}
                      placeholder="Number of members"
                      className="w-full rounded-md border border-border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Payment Instructions & Reference */}
            {hasPaymentInstructions && (
              <div className="rounded-lg bg-bg border border-border p-4 space-y-3">
                <p className="text-xs font-medium text-accent-deep">
                  Payment instructions
                </p>
                <p className="text-sm text-ink whitespace-pre-line">
                  {config.paymentInstructions}
                </p>
                <div className="space-y-1.5 pt-1">
                  <label htmlFor="reg-pay-ref" className="block text-sm font-medium text-ink">
                    Payment Reference / UPI Transaction ID{' '}
                    {requirePaymentRef ? (
                      <span className="text-danger">*</span>
                    ) : (
                      <span className="text-muted font-normal">(Optional)</span>
                    )}
                  </label>
                  <input
                    id="reg-pay-ref"
                    type="text"
                    required={requirePaymentRef}
                    value={paymentRef}
                    onChange={(e) => setPaymentRef(e.target.value)}
                    placeholder="Enter UPI UTR / transaction reference number"
                    className="w-full rounded-md border border-border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                </div>
              </div>
            )}

            {/* Declaration */}
            <div className="pt-2 border-t border-border">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={declaration}
                  onChange={(e) => setDeclaration(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-border accent-accent"
                />
                <span className="text-sm text-ink">
                  I declare that the information entered above is accurate and I agree to follow the guidelines of {FEST_NAME} at {COLLEGE_NAME}.{' '}
                  <span className="text-danger">*</span>
                </span>
              </label>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting || events.length === 0}
                className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl bg-ink text-surface hover:bg-accent hover:text-ink disabled:opacity-60 text-sm font-semibold transition-colors duration-200"
              >
                {submitting ? 'Submitting Registration...' : 'Submit Registration'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
