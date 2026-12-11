'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Archive,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Send,
  Star,
} from 'lucide-react';
import { useAdmin } from '@/components/admin/AdminContext';
import {
  TestimonialEditor,
  type TestimonialFormPayload,
} from '@/components/admin/TestimonialEditor';
import type {
  AdminTestimonialItem,
  TestimonialsListResponse,
} from '@/lib/admin/types';

export function TestimonialsManager() {
  const { admin, activeSite } = useAdmin();
  const isEmpireActive = activeSite?.key === 'skd-empire';
  const canEdit =
    admin.role === 'SUPER_ADMIN' ||
    activeSite?.role === 'ADMIN' ||
    activeSite?.role === 'EDITOR';
  const canAdmin = admin.role === 'SUPER_ADMIN' || activeSite?.role === 'ADMIN';

  const [data, setData] = useState<TestimonialsListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [page, setPage] = useState(1);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<AdminTestimonialItem | null>(null);

  const buildQuery = useCallback(() => {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('pageSize', '20');
    if (search.trim()) params.set('search', search.trim());
    if (statusFilter) params.set('status', statusFilter);
    if (typeFilter) params.set('type', typeFilter);
    if (projectFilter) params.set('projectId', projectFilter);
    return params.toString();
  }, [page, search, statusFilter, typeFilter, projectFilter]);

  const refreshList = useCallback(async () => {
    if (!isEmpireActive) return;
    try {
      const res = await fetch(`/api/admin/testimonials?${buildQuery()}`);
      if (!res.ok) throw new Error('Failed to load testimonials.');
      const payload = (await res.json()) as TestimonialsListResponse;
      setData(payload);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load testimonials.');
    } finally {
      setLoading(false);
    }
  }, [isEmpireActive, buildQuery]);

  useEffect(() => {
    if (!isEmpireActive) return;
    let cancelled = false;
    fetch(`/api/admin/testimonials?${buildQuery()}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to load testimonials.');
        return (await res.json()) as TestimonialsListResponse;
      })
      .then((payload) => {
        if (cancelled) return;
        setData(payload);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(
          err instanceof Error ? err.message : 'Unable to load testimonials.',
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isEmpireActive, buildQuery]);

  async function handleSave(payload: TestimonialFormPayload, publishAfter = false) {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const url = editingItem
        ? `/api/admin/testimonials/${encodeURIComponent(editingItem.id)}`
        : '/api/admin/testimonials';
      const method = editingItem ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(body.message || 'Failed to save testimonial.');
      }
      const saved = (await res.json()) as AdminTestimonialItem;

      if (publishAfter) {
        const pubRes = await fetch(
          `/api/admin/testimonials/${encodeURIComponent(saved.id)}/publish`,
          { method: 'POST' },
        );
        if (!pubRes.ok) {
          const body = (await pubRes.json().catch(() => ({}))) as { message?: string };
          throw new Error(body.message || 'Saved draft, but publish failed.');
        }
        setNotice('Testimonial saved and published.');
      } else {
        setNotice('Testimonial saved as draft.');
      }

      setEditorOpen(false);
      setEditingItem(null);
      await refreshList();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  }

  async function handleAction(
    id: string,
    action: 'publish' | 'unpublish' | 'archive',
  ) {
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/testimonials/${encodeURIComponent(id)}/${action}`,
        { method: 'POST' },
      );
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(body.message || `Failed to ${action} testimonial.`);
      }
      setNotice(`Testimonial ${action}ed successfully.`);
      await refreshList();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed.');
    }
  }

  async function handleMove(index: number, direction: -1 | 1) {
    if (!data) return;
    const target = index + direction;
    if (target < 0 || target >= data.items.length) return;
    const reordered = [...data.items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(target, 0, moved);

    try {
      const res = await fetch('/api/admin/testimonials/reorder', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderedIds: reordered.map((i) => i.id) }),
      });
      if (!res.ok) throw new Error('Failed to reorder testimonials.');
      setNotice('Display order updated.');
      await refreshList();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reorder failed.');
    }
  }

  if (!isEmpireActive) {
    return (
      <div className="rounded-2xl border border-[#E5DED2] bg-white p-8 text-center">
        <p className="text-sm font-medium text-[#0D1F38]">
          Testimonials Management is currently scoped to SKD Empire (`skd-empire`).
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B79A6B]">
            SKD Empire Social Proof
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0D1F38]">
            Testimonials Management
          </h1>
          <p className="mt-1 text-xs text-[#777168]">
            Manage text, image, and YouTube video testimonials with consent verification and publishing controls.
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={() => {
              setEditingItem(null);
              setEditorOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0D1F38] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#163156]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Testimonial</span>
          </button>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#F0C8CE] bg-[#FDF2F4] px-4 py-3 text-xs font-medium text-[#8B2635]"
        >
          {error}
        </div>
      )}

      {notice && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-[#BFE0CD] bg-[#EEF8F2] px-4 py-3 text-xs font-medium text-[#1F6B48]"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E5DED2] bg-white p-4 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777168]">
            Total Testimonials
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#0D1F38]">
            {data?.summary.total ?? '—'}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5DED2] bg-white p-4 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777168]">
            Published Testimonials
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#1F6B48]">
            {data?.summary.published ?? '—'}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5DED2] bg-white p-4 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777168]">
            Draft Testimonials
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#8A6E42]">
            {data?.summary.draft ?? '—'}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5DED2] bg-white p-4 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777168]">
            Video Testimonials
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#0D1F38]">
            {data?.summary.video ?? '—'}
          </p>
        </div>
      </div>

      {editorOpen && data && (
        <TestimonialEditor
          key={editingItem?.id ?? 'new'}
          initialItem={editingItem}
          projects={data.projects}
          mediaOptions={data.mediaOptions}
          canEdit={canEdit}
          saving={saving}
          onSaveDraft={handleSave}
          onCancel={() => {
            setEditorOpen(false);
            setEditingItem(null);
          }}
        />
      )}

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E5DED2] bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777168]" />
          <input
            type="text"
            aria-label="Search testimonials"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search customer, quote, project..."
            className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] py-2 pl-9 pr-3 text-sm text-[#0D1F38]"
          />
        </div>
        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setPage(1);
            setStatusFilter(e.target.value);
          }}
          className="rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3 py-2 text-sm text-[#0D1F38]"
        >
          <option value="">All Statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
          <option value="ARCHIVED">Archived</option>
        </select>
        <select
          aria-label="Filter by type"
          value={typeFilter}
          onChange={(e) => {
            setPage(1);
            setTypeFilter(e.target.value);
          }}
          className="rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3 py-2 text-sm text-[#0D1F38]"
        >
          <option value="">All Types</option>
          <option value="TEXT">Text</option>
          <option value="IMAGE">Image</option>
          <option value="VIDEO">Video</option>
        </select>
        <select
          aria-label="Filter by project"
          value={projectFilter}
          onChange={(e) => {
            setPage(1);
            setProjectFilter(e.target.value);
          }}
          className="rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3 py-2 text-sm text-[#0D1F38]"
        >
          <option value="">All Projects</option>
          {(data?.projects ?? []).map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#E5DED2] bg-white shadow-xs">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="border-b border-[#E5DED2] bg-[#FAF8F3] text-[11px] font-semibold uppercase tracking-wider text-[#777168]">
            <tr>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Associated Project</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Featured</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0EBE2]">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-xs text-[#777168]">
                  Loading testimonials...
                </td>
              </tr>
            ) : !data || data.items.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-xs text-[#777168]">
                  No testimonials found. Click &ldquo;Add Testimonial&rdquo; to create one.
                </td>
              </tr>
            ) : (
              data.items.map((item, idx) => (
                <tr key={item.id} className="hover:bg-[#FAF8F3]/60">
                  <td className="px-4 py-3">
                    <p className="font-medium text-[#0D1F38]">{item.customerName}</p>
                    <p className="text-xs text-[#777168]">
                      {[item.designation, item.customerLocation]
                        .filter(Boolean)
                        .join(' · ') || 'Client'}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs font-medium text-[#555049]">
                    {item.testimonialType}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#0D1F38]">
                    {item.project?.name ?? item.projectName ?? 'General'}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    <span
                      className={`rounded-full px-2.5 py-1 font-medium ${
                        item.publishStatus === 'PUBLISHED'
                          ? 'bg-[#EEF8F2] text-[#1F6B48]'
                          : item.publishStatus === 'ARCHIVED'
                            ? 'bg-[#F5F1E8] text-[#777168]'
                            : 'bg-[#FDF7EC] text-[#8A6E42]'
                      }`}
                    >
                      {item.publishStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {item.isFeatured ? (
                      <Star className="h-4 w-4 fill-[#B79A6B] text-[#B79A6B]" />
                    ) : (
                      <span className="text-[#9B9388]">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#777168]">
                    {new Date(item.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1.5">
                      {canEdit && (
                        <>
                          <button
                            type="button"
                            aria-label={`Move ${item.customerName} up`}
                            disabled={idx === 0}
                            onClick={() => void handleMove(idx, -1)}
                            className="rounded-lg border border-[#E5DED2] p-1.5 text-[#555049] disabled:opacity-40"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Move ${item.customerName} down`}
                            disabled={idx === data.items.length - 1}
                            onClick={() => void handleMove(idx, 1)}
                            className="rounded-lg border border-[#E5DED2] p-1.5 text-[#555049] disabled:opacity-40"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingItem(item);
                              setEditorOpen(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E5DED2] px-2.5 py-1 text-xs font-medium text-[#0D1F38] hover:border-[#B79A6B]"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Edit</span>
                          </button>
                          {item.publishStatus !== 'PUBLISHED' ? (
                            <button
                              type="button"
                              onClick={() => void handleAction(item.id, 'publish')}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#0D1F38] px-2.5 py-1 text-xs font-medium text-white hover:bg-[#163156]"
                            >
                              <Send className="h-3 w-3" />
                              <span>Publish</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void handleAction(item.id, 'unpublish')}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#E5DED2] px-2.5 py-1 text-xs font-medium text-[#555049]"
                            >
                              <EyeOff className="h-3 w-3" />
                              <span>Unpublish</span>
                            </button>
                          )}
                        </>
                      )}
                      {canAdmin && item.publishStatus !== 'ARCHIVED' && (
                        <button
                          type="button"
                          aria-label={`Archive ${item.customerName}`}
                          onClick={() => void handleAction(item.id, 'archive')}
                          className="rounded-lg border border-[#F0C8CE] p-1.5 text-[#8B2635] hover:bg-[#FDF2F4]"
                        >
                          <Archive className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {data && data.pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-[#777168]">
          <span>
            Page {data.pagination.page} of {data.pagination.totalPages} ({data.pagination.total} total)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border border-[#E5DED2] bg-white px-3 py-1.5 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= data.pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-[#E5DED2] bg-white px-3 py-1.5 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
