import { useEffect, useState } from 'react';
import { serverTimestamp } from 'firebase/firestore';
import { Plus, Pencil, Trash2, Upload, X, Eye, EyeOff } from 'lucide-react';
import { normalizeImageUrl } from '../../lib/constants';
import {
  createDocument,
  fetchOrderedCollection,
  patchDocument,
  removeDocument,
  toDatetimeLocalValue,
  toTimestamp,
  uploadPortalImage,
} from '../../lib/firestore';
import { useVisibility } from '../../lib/visibility';

function buildInitialForm(schema, item = null) {
  const values = { hidden: Boolean(item?.hidden) };
  for (const field of schema.fields) {
    if (item && item[field.name] !== undefined && item[field.name] !== null) {
      if (field.type === 'list') {
        values[field.name] = Array.isArray(item[field.name])
          ? item[field.name].join(', ')
          : String(item[field.name]);
      } else if (field.type === 'datetime') {
        values[field.name] = toDatetimeLocalValue(item[field.name]);
      } else {
        values[field.name] = String(item[field.name]);
      }
    } else if (field.defaultValue !== undefined) {
      values[field.name] = String(field.defaultValue);
    } else if (field.type === 'select' && field.options?.length) {
      values[field.name] = field.options[0];
    } else {
      values[field.name] = '';
    }
  }
  return values;
}

export default function CollectionEditor({ schema }) {
  const { visibility, updateVisibility } = useVisibility();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formValues, setFormValues] = useState(() => buildInitialForm(schema));
  const [saving, setSaving] = useState(false);
  const [clearingSamples, setClearingSamples] = useState(false);
  const [uploadingField, setUploadingField] = useState('');
  const [formError, setFormError] = useState('');

  async function loadItems() {
    setLoading(true);
    setError('');
    try {
      const data = await fetchOrderedCollection(schema.collectionName);
      setItems(data);
    } catch (err) {
      setError(err.message || `Failed to load ${schema.title}.`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setShowForm(false);
    setEditingId(null);
    setFormError('');
    setFormValues(buildInitialForm(schema));
    loadItems();
  }, [schema]);

  function openNewForm() {
    setEditingId(null);
    setFormValues(buildInitialForm(schema));
    setFormError('');
    setShowForm(true);
  }

  function openEditForm(item) {
    setEditingId(item.id);
    setFormValues(buildInitialForm(schema, item));
    setFormError('');
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setFormError('');
  }

  function updateField(name, val) {
    setFormValues((prev) => ({ ...prev, [name]: val }));
  }

  async function handleImageUpload(fieldName, file) {
    if (!file) return;
    setFormError('');
    setUploadingField(fieldName);
    try {
      const downloadUrl = await uploadPortalImage(schema.collectionName, file);
      updateField(fieldName, downloadUrl);
    } catch (err) {
      setFormError(err.message || 'Image upload failed.');
    } finally {
      setUploadingField('');
    }
  }

  async function handleSave(e) {
    e.preventDefault();
    setFormError('');

    const payload = {
      hidden: Boolean(formValues.hidden),
    };
    for (const field of schema.fields) {
      const raw = formValues[field.name] ?? '';

      if (field.required && String(raw).trim() === '') {
        setFormError(`${field.label} is required.`);
        return;
      }

      if (field.type === 'number') {
        const parsed = raw === '' ? 0 : Number(raw);
        if (Number.isNaN(parsed)) {
          setFormError(`${field.label} must be a valid number.`);
          return;
        }
        payload[field.name] = parsed;
      } else if (field.type === 'list') {
        payload[field.name] = String(raw)
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      } else if (field.type === 'datetime') {
        payload[field.name] = raw ? toTimestamp(raw) : null;
      } else if (field.type === 'image') {
        payload[field.name] = normalizeImageUrl(raw);
      } else {
        payload[field.name] = String(raw).trim();
      }
    }

    // If user manually edits or creates a recruiter, treat it as custom/non-sample
    if (schema.collectionName === 'portal_recruiters' && !editingId) {
      payload.isSample = false;
    }

    setSaving(true);
    try {
      if (editingId) {
        await patchDocument(schema.collectionName, editingId, payload);
      } else {
        if (schema.autoPublishedAt) {
          payload.publishedAt = serverTimestamp();
        }
        await createDocument(schema.collectionName, payload);
      }
      closeForm();
      await loadItems();
    } catch (err) {
      setFormError(err.message || 'Unable to save entry.');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleHidden(item) {
    const nextHidden = !item.hidden;
    setError('');
    try {
      await patchDocument(schema.collectionName, item.id, { hidden: nextHidden });
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, hidden: nextHidden } : row))
      );
    } catch (err) {
      setError(err.message || 'Unable to update visibility.');
    }
  }

  async function handleDelete(item) {
    const label = schema.getTitle(item);
    if (!window.confirm(`Delete "${label}"? This action cannot be undone.`)) {
      return;
    }
    setError('');
    try {
      await removeDocument(schema.collectionName, item.id);
      if (editingId === item.id) closeForm();
      await loadItems();
    } catch (err) {
      setError(err.message || 'Unable to delete entry.');
    }
  }

  async function handleRemoveAllSampleRecruiters() {
    if (
      !window.confirm(
        'Remove all sample/placeholder company names? Real recruiters you added will be kept.'
      )
    ) {
      return;
    }
    setClearingSamples(true);
    setError('');
    try {
      const sampleItems = items.filter((it) => it.isSample);
      await Promise.all(
        sampleItems.map((it) => removeDocument(schema.collectionName, it.id))
      );
      await updateVisibility((prev) => ({ ...prev, showSampleRecruiters: false }));
      await loadItems();
    } catch (err) {
      setError(err.message || 'Unable to remove sample companies.');
    } finally {
      setClearingSamples(false);
    }
  }

  const isRecruiters = schema.collectionName === 'portal_recruiters';
  const hasSampleItems = items.some((it) => it.isSample);
  const showSampleBanner =
    isRecruiters && (hasSampleItems || visibility.showSampleRecruiters);

  return (
    <div className="space-y-6">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-ink">{schema.title}</h2>
          <p className="text-sm text-muted">{schema.description}</p>
        </div>
        {!showForm && (
          <button
            type="button"
            onClick={openNewForm}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-ink text-surface hover:bg-accent hover:text-ink text-sm font-semibold rounded-xl transition-colors duration-200 shrink-0"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Add Entry</span>
          </button>
        )}
      </div>

      {/* Bulk Sample Company Removal Control for Recruiters */}
      {showSampleBanner && (
        <div className="rounded-lg bg-bg border border-border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-ink">
              Sample / Placeholder Recruiter Companies
            </p>
            <p className="text-xs text-muted">
              {hasSampleItems
                ? 'You can hide or delete individual sample companies below, or remove all sample companies in one click when adding real recruiters.'
                : 'Sample companies are currently enabled when the directory is empty. Turn them off anytime.'}
            </p>
          </div>
          <button
            type="button"
            disabled={clearingSamples}
            onClick={handleRemoveAllSampleRecruiters}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-md border border-danger-border bg-danger-bg text-xs font-medium text-danger hover:opacity-85 disabled:opacity-60 transition-opacity duration-200 shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {clearingSamples ? 'Removing...' : 'Remove All Sample Companies'}
            </span>
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-md bg-danger-bg border border-danger-border p-3.5 text-sm text-danger">
          {error}
        </div>
      )}

      {/* Add / Edit Form */}
      {showForm && (
        <form
          onSubmit={handleSave}
          className="rounded-lg bg-surface border border-border p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center justify-between pb-3 border-b border-border">
            <h3 className="text-base font-semibold text-ink">
              {editingId ? `Edit ${schema.title}` : `New ${schema.title} Entry`}
            </h3>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Close form"
              className="p-1.5 rounded-md text-muted hover:text-ink hover:bg-bg transition-colors duration-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {formError && (
            <div className="rounded-md bg-danger-bg border border-danger-border p-3 text-sm text-danger">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4">
            {schema.fields.map((field) => {
              const value = formValues[field.name] ?? '';
              const inputId = `field-${schema.collectionName}-${field.name}`;

              if (field.type === 'textarea') {
                return (
                  <div key={field.name} className="space-y-1.5">
                    <label htmlFor={inputId} className="block text-sm font-medium text-ink">
                      {field.label} {field.required && <span className="text-danger">*</span>}
                    </label>
                    <textarea
                      id={inputId}
                      rows={4}
                      value={value}
                      onChange={(e) => updateField(field.name, e.target.value)}
                      placeholder={field.placeholder || ''}
                      className="w-full rounded-md border border-border bg-bg px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
                    />
                  </div>
                );
              }

              if (field.type === 'select') {
                return (
                  <div key={field.name} className="space-y-1.5">
                    <label htmlFor={inputId} className="block text-sm font-medium text-ink">
                      {field.label} {field.required && <span className="text-danger">*</span>}
                    </label>
                    <select
                      id={inputId}
                      value={value}
                      onChange={(e) => updateField(field.name, e.target.value)}
                      className="w-full rounded-md border border-border bg-bg px-3.5 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
                    >
                      {field.options?.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              }

              if (field.type === 'image') {
                const isUploading = uploadingField === field.name;
                const previewSrc = normalizeImageUrl(value);
                return (
                  <div key={field.name} className="space-y-2">
                    <label htmlFor={inputId} className="block text-sm font-medium text-ink">
                      {field.label} {field.required && <span className="text-danger">*</span>}
                    </label>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        id={inputId}
                        type="text"
                        value={value}
                        onChange={(e) => updateField(field.name, e.target.value)}
                        onBlur={(e) => {
                          const normalized = normalizeImageUrl(e.target.value);
                          if (normalized && normalized !== e.target.value) {
                            updateField(field.name, normalized);
                          }
                        }}
                        placeholder="Paste Google Drive link or direct image URL"
                        className="flex-1 rounded-md border border-border bg-bg px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
                      />
                      <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md border border-border bg-bg hover:border-accent text-sm font-medium text-ink cursor-pointer transition-colors duration-200 shrink-0">
                        <Upload className="h-4 w-4 text-accent-deep" aria-hidden="true" />
                        <span>{isUploading ? 'Uploading...' : 'Upload Image'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={isUploading}
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleImageUpload(field.name, f);
                            e.target.value = '';
                          }}
                          className="sr-only"
                        />
                      </label>
                    </div>

                    <p className="text-xs text-muted leading-relaxed">
                      <strong className="font-semibold text-ink">Google Drive works free (Spark plan):</strong>{' '}
                      Share image as &ldquo;Anyone with the link → Viewer&rdquo; and paste the Drive link — it converts automatically for fast loading. Direct file upload requires Firebase Blaze.
                    </p>
                    {field.hint && <p className="text-xs text-muted">{field.hint}</p>}

                    {previewSrc && (
                      <div className="flex items-center gap-3 pt-1">
                        <img
                          src={previewSrc}
                          alt="Preview"
                          className="h-14 w-20 object-cover rounded border border-border bg-bg"
                        />
                        <button
                          type="button"
                          onClick={() => updateField(field.name, '')}
                          className="text-xs text-danger hover:underline"
                        >
                          Clear image
                        </button>
                      </div>
                    )}
                  </div>
                );
              }

              const inputType =
                field.type === 'number'
                  ? 'number'
                  : field.type === 'datetime'
                  ? 'datetime-local'
                  : 'text';

              return (
                <div key={field.name} className="space-y-1.5">
                  <label htmlFor={inputId} className="block text-sm font-medium text-ink">
                    {field.label} {field.required && <span className="text-danger">*</span>}
                  </label>
                  <input
                    id={inputId}
                    type={inputType}
                    value={value}
                    onChange={(e) => updateField(field.name, e.target.value)}
                    placeholder={field.placeholder || ''}
                    className="w-full rounded-md border border-border bg-bg px-3.5 py-2 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                  {field.hint && <p className="text-xs text-muted">{field.hint}</p>}
                </div>
              );
            })}

            {/* Hide from public view toggle */}
            <label className="flex items-center gap-2.5 pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(formValues.hidden)}
                onChange={(e) => updateField('hidden', e.target.checked)}
                className="h-4 w-4 rounded border-border accent-accent"
              />
              <span className="text-sm text-ink">
                Hide this entry from public pages (remaining items rearrange automatically)
              </span>
            </label>
          </div>

          <div className="pt-3 border-t border-border flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving || Boolean(uploadingField)}
              className="px-5 py-2 bg-ink text-surface hover:bg-accent hover:text-ink disabled:opacity-60 text-sm font-semibold rounded-xl transition-colors duration-200"
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="px-4 py-2 rounded-md border border-border bg-bg hover:border-accent text-ink text-sm font-medium transition-colors duration-200"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Existing items list */}
      {loading ? (
        <div className="space-y-2.5">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-16 rounded-lg bg-surface border border-border animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-lg bg-surface border border-border p-8 text-center text-sm text-muted">
          No entries in {schema.title} yet. Click “Add Entry” to create the first one.
        </div>
      ) : (
        <div className="rounded-lg bg-surface border border-border divide-y divide-border overflow-hidden">
          {items.map((item) => {
            const previewImg = item.imageUrl || item.photoUrl || item.logoUrl;
            const isHidden = Boolean(item.hidden);
            return (
              <div
                key={item.id}
                className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isHidden ? 'bg-bg/50' : ''
                }`}
              >
                <div className={`flex items-center gap-3 min-w-0 ${isHidden ? 'opacity-65' : ''}`}>
                  {previewImg && (
                    <img
                      src={previewImg}
                      alt=""
                      className="h-11 w-14 object-cover rounded border border-border bg-bg shrink-0"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-ink truncate">
                        {schema.getTitle(item)}
                      </p>
                      {isHidden && (
                        <span className="px-2 py-0.5 rounded border border-warning-border bg-warning-bg text-[11px] font-medium text-warning label-tag">
                          Hidden
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-muted truncate label-tag">
                      {schema.getSubtitle(item)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => handleToggleHidden(item)}
                    title={isHidden ? 'Show on public site' : 'Hide from public site'}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border bg-bg hover:border-accent text-xs font-medium text-ink transition-colors duration-200"
                  >
                    {isHidden ? (
                      <>
                        <Eye className="h-3.5 w-3.5 text-accent-deep" aria-hidden="true" />
                        <span>Show</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
                        <span>Hide</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditForm(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-border bg-bg hover:border-accent text-xs font-medium text-ink transition-colors duration-200"
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-danger-border bg-danger-bg text-xs font-medium text-danger hover:opacity-85 transition-opacity duration-200"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
