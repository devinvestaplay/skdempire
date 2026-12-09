'use client';

import {
  AlertCircle,
  Archive,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Plus,
  Search,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type {
  ProjectCategory,
  ProjectLifecycleStatus,
  ProjectListItem,
  ProjectsListResponse,
  PublishStatus,
} from '@/lib/admin/types';
import { useAdmin } from './AdminContext';

const CATEGORIES: ProjectCategory[] = [
  'RESIDENTIAL',
  'COMMERCIAL',
  'MIXED_USE',
  'TOWNSHIP',
  'PLOTTED_DEVELOPMENT',
];

const LIFECYCLE_STATUSES: ProjectLifecycleStatus[] = [
  'UPCOMING',
  'LAUNCHED',
  'ONGOING',
  'OPEN_FOR_ENQUIRY',
  'DELIVERED',
  'SOLD_OUT',
];

const PUBLISH_STATUSES: PublishStatus[] = ['DRAFT', 'REVIEW', 'PUBLISHED', 'ARCHIVED'];

function formatEnumLabel(value: string): string {
  return value
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function ProjectsManager() {
  const router = useRouter();
  const { admin, activeSite } = useAdmin();

  const canEdit =
    admin.role === 'SUPER_ADMIN' ||
    activeSite?.role === 'ADMIN' ||
    activeSite?.role === 'EDITOR';
  const canPublish =
    admin.role === 'SUPER_ADMIN' || activeSite?.role === 'ADMIN';

  const [items, setItems] = useState<ProjectListItem[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [lifecycleStatus, setLifecycleStatus] = useState('');
  const [publishStatus, setPublishStatus] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionBusyId, setActionBusyId] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newLocation, setNewLocation] = useState('');
  const [newCategory, setNewCategory] = useState<ProjectCategory>('PLOTTED_DEVELOPMENT');
  const [newLifecycle, setNewLifecycle] =
    useState<ProjectLifecycleStatus>('UPCOMING');
  const [createError, setCreateError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const isEmpireActive = activeSite?.key === 'skd-empire';

  const buildQueryString = useCallback(() => {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', '10');
    if (search.trim()) params.set('search', search.trim());
    if (category) params.set('category', category);
    if (lifecycleStatus) params.set('lifecycleStatus', lifecycleStatus);
    if (publishStatus) params.set('publishStatus', publishStatus);
    return params.toString();
  }, [page, search, category, lifecycleStatus, publishStatus]);

  const reloadProjects = useCallback(async () => {
    if (!isEmpireActive) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/projects?${buildQueryString()}`);
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(errBody.message || 'Failed to load projects.');
      }
      const data = (await res.json()) as ProjectsListResponse;
      setItems(data.items);
      setTotalPages(data.pagination.totalPages);
      setTotal(data.pagination.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load projects.');
    } finally {
      setLoading(false);
    }
  }, [isEmpireActive, buildQueryString]);

  useEffect(() => {
    if (!isEmpireActive) {
      return;
    }

    let cancelled = false;
    fetch(`/api/admin/projects?${buildQueryString()}`)
      .then(async (res) => {
        if (!res.ok) {
          const errBody = (await res.json().catch(() => ({}))) as { message?: string };
          throw new Error(errBody.message || 'Failed to load projects.');
        }
        return (await res.json()) as ProjectsListResponse;
      })
      .then((data) => {
        if (cancelled) return;
        setError(null);
        setItems(data.items);
        setTotalPages(data.pagination.totalPages);
        setTotal(data.pagination.total);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unable to load projects.');
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isEmpireActive, buildQueryString]);

  async function handleCreateSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreateError(null);

    const trimmedName = newName.trim();
    const trimmedSlug = newSlug.trim() || slugify(trimmedName);

    if (trimmedName.length < 2) {
      setCreateError('Project name must be at least 2 characters.');
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(trimmedSlug)) {
      setCreateError('Slug must be lowercase alphanumeric with hyphens.');
      return;
    }

    setCreating(true);
    try {
      const res = await fetch('/api/admin/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          slug: trimmedSlug,
          location: newLocation.trim() || undefined,
          category: newCategory,
          lifecycleStatus: newLifecycle,
        }),
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as {
          message?: string | string[];
        };
        const msg = Array.isArray(errBody.message)
          ? errBody.message.join(', ')
          : errBody.message;
        setCreateError(msg || 'Failed to create project.');
        return;
      }

      const created = (await res.json()) as { id: string };
      setCreateOpen(false);
      setNewName('');
      setNewSlug('');
      setNewLocation('');
      router.push(`/admin/projects/${created.id}`);
    } catch {
      setCreateError('Unable to reach server. Please try again.');
    } finally {
      setCreating(false);
    }
  }

  async function handleQuickAction(projectId: string, action: 'publish' | 'archive') {
    setActionBusyId(projectId);
    setError(null);
    try {
      const res = await fetch(`/api/admin/projects/${projectId}/${action}`, {
        method: 'POST',
      });
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(errBody.message || `Failed to ${action} project.`);
      }
      await reloadProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : `Unable to ${action} project.`);
    } finally {
      setActionBusyId(null);
    }
  }

  if (!isEmpireActive) {
    return (
      <div className="rounded-2xl border border-[#E5DED2] bg-white p-8 text-center shadow-xs">
        <p className="text-base font-semibold text-[#0D1F38]">
          SKD Empire Scope Required
        </p>
        <p className="mt-1.5 text-sm text-[#777168]">
          Phase 4 Projects Management is scoped exclusively to{' '}
          <span className="font-semibold text-[#0D1F38]">SKD Empire (skd-empire)</span>.
          Switch to SKD Empire in the top site selector to manage projects.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B79A6B]">
            SKD Empire Portfolio
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0D1F38]">
            Projects Management
          </h1>
        </div>

        {canEdit && (
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0D1F38] px-4 py-2.5 text-sm font-semibold text-[#FAF8F3] shadow-xs transition hover:bg-[#163156]"
          >
            <Plus className="h-4 w-4" />
            <span>Add Project</span>
          </button>
        )}
      </div>

      {/* Search & Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E5DED2] bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777168]" />
          <input
            type="search"
            aria-label="Search projects"
            placeholder="Search name, slug, location..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] py-2 pl-9 pr-3 text-sm text-[#0D1F38] focus:border-[#B79A6B] focus:bg-white focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3 py-2 text-sm text-[#0D1F38] focus:border-[#B79A6B] focus:outline-none"
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {formatEnumLabel(c)}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by lifecycle status"
          value={lifecycleStatus}
          onChange={(e) => {
            setLifecycleStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3 py-2 text-sm text-[#0D1F38] focus:border-[#B79A6B] focus:outline-none"
        >
          <option value="">All Lifecycle Statuses</option>
          {LIFECYCLE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {formatEnumLabel(s)}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by publishing status"
          value={publishStatus}
          onChange={(e) => {
            setPublishStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3 py-2 text-sm text-[#0D1F38] focus:border-[#B79A6B] focus:outline-none"
        >
          <option value="">All Publishing States</option>
          {PUBLISH_STATUSES.map((p) => (
            <option key={p} value={p}>
              {formatEnumLabel(p)}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-2xl border border-[#8B2635]/20 bg-[#8B2635]/5 p-4 text-sm text-[#8B2635]"
        >
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Listing Table */}
      <section className="overflow-hidden rounded-2xl border border-[#E5DED2] bg-white shadow-xs">
        {loading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="h-12 animate-pulse rounded-xl bg-[#FAF8F3]" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#FAF8F3] text-[#B79A6B] ring-1 ring-[#E5DED2]">
              <Building2 className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-[#0D1F38]">
              No projects found
            </h2>
            <p className="mt-1 text-sm text-[#777168]">
              Create a project or adjust your search and filter criteria.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5DED2] bg-[#FAF8F3] text-xs uppercase tracking-wider text-[#777168]">
                  <th className="px-5 py-3 font-semibold">Project</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Lifecycle</th>
                  <th className="px-5 py-3 font-semibold">Publishing</th>
                  <th className="px-5 py-3 font-semibold">Updated</th>
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DED2]">
                {items.map((project) => (
                  <tr key={project.id} className="hover:bg-[#FAF8F3]/60">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-[#0D1F38]">{project.name}</div>
                      <div className="text-xs text-[#777168]">/{project.slug}</div>
                    </td>
                    <td className="px-5 py-3.5 text-[#555049]">
                      {formatEnumLabel(project.category)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="inline-block rounded-md bg-[#F1ECE3] px-2.5 py-0.5 text-xs font-medium text-[#0D1F38]">
                        {formatEnumLabel(project.lifecycleStatus)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          project.publishStatus === 'PUBLISHED'
                            ? 'bg-[#1F6B4E]/15 text-[#1F6B4E]'
                            : project.publishStatus === 'ARCHIVED'
                              ? 'bg-[#777168]/15 text-[#555049]'
                              : 'bg-[#B79A6B]/20 text-[#8A6E42]'
                        }`}
                      >
                        {project.publishStatus}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-[#777168]">
                      {new Date(project.updatedAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/projects/${project.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-[#E5DED2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0D1F38] transition hover:border-[#B79A6B]"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </Link>
                        {canPublish && project.publishStatus !== 'PUBLISHED' && (
                          <button
                            type="button"
                            disabled={actionBusyId === project.id}
                            onClick={() => void handleQuickAction(project.id, 'publish')}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#1F6B4E]/10 px-2.5 py-1.5 text-xs font-semibold text-[#1F6B4E] transition hover:bg-[#1F6B4E]/20 disabled:opacity-50"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Publish</span>
                          </button>
                        )}
                        {canPublish && project.publishStatus !== 'ARCHIVED' && (
                          <button
                            type="button"
                            disabled={actionBusyId === project.id}
                            onClick={() => void handleQuickAction(project.id, 'archive')}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#8B2635]/10 px-2.5 py-1.5 text-xs font-semibold text-[#8B2635] transition hover:bg-[#8B2635]/20 disabled:opacity-50"
                          >
                            <Archive className="h-3.5 w-3.5" />
                            <span>Archive</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-[#E5DED2] px-5 py-3 text-xs text-[#777168]">
          <span>
            Showing {items.length} of {total} project{total === 1 ? '' : 's'}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
              className="rounded-lg border border-[#E5DED2] bg-white p-1.5 text-[#0D1F38] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="font-medium text-[#0D1F38]">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next page"
              className="rounded-lg border border-[#E5DED2] bg-white p-1.5 text-[#0D1F38] disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Add Project Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1F38]/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-2xl border border-[#E5DED2] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5DED2] pb-4">
              <h2 className="text-lg font-semibold text-[#0D1F38]">
                Add SKD Empire Project
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg p-1.5 text-[#777168] hover:bg-[#FAF8F3]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} noValidate className="mt-5 space-y-4">
              {createError && (
                <div
                  role="alert"
                  className="rounded-xl border border-[#8B2635]/20 bg-[#8B2635]/5 px-4 py-2.5 text-sm text-[#8B2635]"
                >
                  {createError}
                </div>
              )}

              <div>
                <label
                  htmlFor="new-project-name"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
                >
                  Project Name
                </label>
                <input
                  id="new-project-name"
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => {
                    const val = e.target.value;
                    setNewName(val);
                    if (!newSlug || newSlug === slugify(newName)) {
                      setNewSlug(slugify(val));
                    }
                  }}
                  placeholder="e.g. YEIDA Sector 18"
                  className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38] focus:border-[#B79A6B] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="new-project-slug"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
                >
                  URL Slug
                </label>
                <input
                  id="new-project-slug"
                  type="text"
                  required
                  value={newSlug}
                  onChange={(e) => setNewSlug(e.target.value)}
                  placeholder="e.g. yeida-sector-18"
                  className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38] focus:border-[#B79A6B] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="new-project-location"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
                >
                  Location (Optional)
                </label>
                <input
                  id="new-project-location"
                  type="text"
                  value={newLocation}
                  onChange={(e) => setNewLocation(e.target.value)}
                  placeholder="e.g. Yamuna Expressway, Sector 18"
                  className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38] focus:border-[#B79A6B] focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="new-project-category"
                    className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
                  >
                    Category
                  </label>
                  <select
                    id="new-project-category"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as ProjectCategory)}
                    className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3 py-2.5 text-sm text-[#0D1F38] focus:border-[#B79A6B] focus:outline-none"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {formatEnumLabel(c)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="new-project-lifecycle"
                    className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
                  >
                    Lifecycle Status
                  </label>
                  <select
                    id="new-project-lifecycle"
                    value={newLifecycle}
                    onChange={(e) =>
                      setNewLifecycle(e.target.value as ProjectLifecycleStatus)
                    }
                    className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3 py-2.5 text-sm text-[#0D1F38] focus:border-[#B79A6B] focus:outline-none"
                  >
                    {LIFECYCLE_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {formatEnumLabel(s)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl border border-[#E5DED2] px-4 py-2 text-sm font-medium text-[#555049] hover:bg-[#FAF8F3]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-xl bg-[#0D1F38] px-4 py-2 text-sm font-semibold text-[#FAF8F3] hover:bg-[#163156] disabled:opacity-60"
                >
                  {creating ? 'Creating...' : 'Create Draft'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
