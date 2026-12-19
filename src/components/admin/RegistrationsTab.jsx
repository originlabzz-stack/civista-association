import { useEffect, useMemo, useState } from 'react';
import { Download, Trash2, RefreshCw } from 'lucide-react';
import {
  fetchOrderedCollection,
  fetchUnorderedCollection,
  formatDate,
  patchDocument,
  removeDocument,
  toMillis,
} from '../../lib/firestore';

function csvEscape(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export default function RegistrationsTab() {
  const [registrations, setRegistrations] = useState([]);
  const [configuredEvents, setConfiguredEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [eventFilter, setEventFilter] = useState('All');
  const [collegeFilter, setCollegeFilter] = useState('All');

  async function loadData() {
    setLoading(true);
    setError('');
    try {
      const [regs, evts] = await Promise.all([
        fetchUnorderedCollection('portal_registrations'),
        fetchOrderedCollection('portal_fest_events'),
      ]);
      const sorted = [...regs].sort(
        (a, b) => toMillis(b.createdAt) - toMillis(a.createdAt)
      );
      setRegistrations(sorted);
      setConfiguredEvents(evts.map((e) => e.name).filter(Boolean));
    } catch (err) {
      setError(err.message || 'Failed to load registrations.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const eventOptions = useMemo(() => {
    const set = new Set(configuredEvents);
    for (const r of registrations) {
      if (Array.isArray(r.events)) {
        r.events.forEach((ev) => set.add(ev));
      }
    }
    return ['All', ...Array.from(set)];
  }, [registrations, configuredEvents]);

  const collegeOptions = useMemo(() => {
    const set = new Set();
    for (const r of registrations) {
      if (r.college) set.add(r.college);
    }
    return ['All', ...Array.from(set).sort()];
  }, [registrations]);

  const filtered = useMemo(() => {
    return registrations.filter((r) => {
      const matchesEvent =
        eventFilter === 'All' ||
        (Array.isArray(r.events) && r.events.includes(eventFilter));
      const matchesCollege =
        collegeFilter === 'All' || r.college === collegeFilter;
      return matchesEvent && matchesCollege;
    });
  }, [registrations, eventFilter, collegeFilter]);

  async function toggleStatus(reg) {
    const nextStatus = reg.status === 'confirmed' ? 'pending' : 'confirmed';
    setError('');
    try {
      await patchDocument('portal_registrations', reg.id, { status: nextStatus });
      setRegistrations((prev) =>
        prev.map((item) =>
          item.id === reg.id ? { ...item, status: nextStatus } : item
        )
      );
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    }
  }

  async function handleDelete(reg) {
    if (!window.confirm(`Delete registration for "${reg.name}"?`)) return;
    setError('');
    try {
      await removeDocument('portal_registrations', reg.id);
      setRegistrations((prev) => prev.filter((item) => item.id !== reg.id));
    } catch (err) {
      setError(err.message || 'Failed to delete registration.');
    }
  }

  function exportCsv() {
    const headers = [
      'Reference Code',
      'Name',
      'College',
      'Department',
      'Year/Semester',
      'Register No',
      'Email',
      'Phone',
      'Events',
      'Team Name',
      'Team Size',
      'Payment Reference',
      'Status',
      'Submitted At',
    ];

    const rows = filtered.map((r) => [
      r.id.slice(-6).toUpperCase(),
      r.name || '',
      r.college || '',
      r.department || '',
      r.year || '',
      r.registerNo || '',
      r.email || '',
      r.phone || '',
      Array.isArray(r.events) ? r.events.join('; ') : '',
      r.teamName || '',
      r.teamSize ?? '',
      r.paymentRef || '',
      r.status || 'pending',
      formatDate(r.createdAt, true),
    ]);

    const csvContent =
      '\uFEFF' +
      [headers, ...rows].map((row) => row.map(csvEscape).join(',')).join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const today = new Date().toISOString().slice(0, 10);
    link.download = `karnak-registrations-${today}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-ink">Tech Fest Registrations</h2>
          <p className="text-sm text-muted">
            Showing {filtered.length} of {registrations.length} submission{registrations.length === 1 ? '' : 's'}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-border bg-surface hover:border-accent text-sm font-medium text-ink transition-colors duration-200"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={exportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-ink text-surface hover:bg-accent hover:text-ink disabled:opacity-60 text-sm font-semibold rounded-xl transition-colors duration-200"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-lg bg-surface border border-border p-4">
        <div className="space-y-1">
          <label htmlFor="filter-event" className="block text-xs font-medium text-muted label-tag">
            Filter by Event
          </label>
          <select
            id="filter-event"
            value={eventFilter}
            onChange={(e) => setEventFilter(e.target.value)}
            className="w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
          >
            {eventOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="filter-college" className="block text-xs font-medium text-muted label-tag">
            Filter by College
          </label>
          <select
            id="filter-college"
            value={collegeFilter}
            onChange={(e) => setCollegeFilter(e.target.value)}
            className="w-full rounded-md border border-border bg-bg px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
          >
            {collegeOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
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
      ) : filtered.length === 0 ? (
        <div className="rounded-lg bg-surface border border-border p-8 text-center text-sm text-muted">
          No registrations match the selected filters.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((reg) => {
            const isConfirmed = reg.status === 'confirmed';
            return (
              <div
                key={reg.id}
                className="rounded-lg bg-surface border border-border p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded bg-bg border border-border text-xs font-semibold text-ink label-tag">
                        #{reg.id.slice(-6).toUpperCase()}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded border text-xs font-medium label-tag ${
                          isConfirmed
                            ? 'bg-success-bg border-success-border text-success'
                            : 'bg-warning-bg border-warning-border text-warning'
                        }`}
                      >
                        {isConfirmed ? 'confirmed' : 'pending'}
                      </span>
                      <span className="text-xs text-muted label-tag">
                        {formatDate(reg.createdAt, true)}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-ink">{reg.name}</h3>
                    <p className="text-sm text-muted">
                      {reg.college} · {reg.department} ({reg.year})
                      {reg.registerNo ? ` · Reg: ${reg.registerNo}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleStatus(reg)}
                      className="px-3 py-1.5 rounded-md border border-border bg-bg hover:border-accent text-xs font-medium text-ink transition-colors duration-200"
                    >
                      {isConfirmed ? 'Mark Pending' : 'Confirm'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(reg)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-danger-border bg-danger-bg text-xs font-medium text-danger hover:opacity-85 transition-opacity duration-200"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-3 border-t border-border text-xs sm:text-sm">
                  <div>
                    <span className="text-muted">Contact: </span>
                    <span className="text-ink break-all">
                      {reg.phone} · {reg.email}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted">Events: </span>
                    <span className="text-ink font-medium">
                      {Array.isArray(reg.events) ? reg.events.join(', ') : '-'}
                    </span>
                  </div>
                  {(reg.teamName || reg.paymentRef) && (
                    <div>
                      {reg.teamName && (
                        <span>
                          <span className="text-muted">Team: </span>
                          <span className="text-ink">
                            {reg.teamName} ({reg.teamSize || 1})
                          </span>
                        </span>
                      )}
                      {reg.teamName && reg.paymentRef && ' · '}
                      {reg.paymentRef && (
                        <span>
                          <span className="text-muted">Pay Ref: </span>
                          <span className="text-ink label-tag">{reg.paymentRef}</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
