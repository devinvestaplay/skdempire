'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  FileText,
  Film,
  Link2,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { useAdmin } from '@/components/admin/AdminContext';
import type { AdminMediaAssetItem, MediaListResponse } from '@/lib/admin/types';

function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function MediaLibraryManager() {
  const { admin, activeSite } = useAdmin();
  const isEmpireActive = activeSite?.key === 'skd-empire';
  const canEdit =
    admin.role === 'SUPER_ADMIN' ||
    activeSite?.role === 'ADMIN' ||
    activeSite?.role === 'EDITOR';
  const canAdmin = admin.role === 'SUPER_ADMIN' || activeSite?.role === 'ADMIN';

  const [data, setData] = useState<MediaListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);

  const buildQuery = useCallback(() => {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: '24',
    });
    if (search.trim()) params.set('search', search.trim());
    if (typeFilter) params.set('mediaType', typeFilter);
    return params.toString();
  }, [page, search, typeFilter]);

  const refreshMedia = useCallback(async () => {
    if (!isEmpireActive) return;
    try {
      const res = await fetch(`/api/admin/media?${buildQuery()}`);
      if (!res.ok) throw new Error('Failed to load Media Library.');
      const payload = (await res.json()) as MediaListResponse;
      setData(payload);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load media.');
    } finally {
      setLoading(false);
    }
  }, [isEmpireActive, buildQuery]);

  useEffect(() => {
    if (!isEmpireActive) return;
    let cancelled = false;
    fetch(`/api/admin/media?${buildQuery()}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to load Media Library.');
        return (await res.json()) as MediaListResponse;
      })
      .then((payload) => {
        if (cancelled) return;
        setData(payload);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unable to load media.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isEmpireActive, buildQuery]);

  async function handleUpload(file: File | null) {
    if (!file) return;
    setUploading(true);
    setError(null);
    setNotice(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/admin/media/upload', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(body.message || 'Upload failed.');
      }
      setNotice(`Uploaded "${file.name}" to Media Library.`);
      await refreshMedia();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  }

  async function handleDelete(asset: AdminMediaAssetItem) {
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/media/${encodeURIComponent(asset.id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(body.message || 'Delete failed.');
      }
      setNotice(`Deleted "${asset.fileName}".`);
      await refreshMedia();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed.');
    }
  }

  if (!isEmpireActive) {
    return (
      <div className="rounded-2xl border border-[#E5DED2] bg-white p-8 text-center">
        <p className="text-sm font-medium text-[#0D1F38]">
          Media Library is currently scoped to SKD Empire (`skd-empire`).
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B79A6B]">
            SKD Empire Assets
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0D1F38]">
            Media Library
          </h1>
          <p className="mt-1 text-xs text-[#777168]">
            Upload images, videos, and PDF brochures, inspect CMS usage references, and reuse assets across projects, SEO, and testimonials.
          </p>
        </div>

        {canEdit && (
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0D1F38] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#163156]">
            <Upload className="h-4 w-4" />
            <span>{uploading ? 'Uploading...' : 'Upload Asset'}</span>
            <input
              type="file"
              className="sr-only"
              disabled={uploading}
              onChange={(e) => void handleUpload(e.target.files?.[0] ?? null)}
            />
          </label>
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

      {/* Summary */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#E5DED2] bg-white p-4 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777168]">
            Total Assets
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#0D1F38]">
            {data?.summary.total ?? '—'}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5DED2] bg-white p-4 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777168]">
            Images
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#0D1F38]">
            {data?.summary.images ?? '—'}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5DED2] bg-white p-4 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777168]">
            Videos
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#0D1F38]">
            {data?.summary.videos ?? '—'}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E5DED2] bg-white p-4 shadow-xs">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777168]">
            PDF Brochures
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#0D1F38]">
            {data?.summary.documents ?? '—'}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 rounded-2xl border border-[#E5DED2] bg-white p-4 shadow-xs">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777168]" />
          <input
            type="text"
            aria-label="Search media assets"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            placeholder="Search filename or alt text..."
            className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] py-2 pl-9 pr-3 text-sm text-[#0D1F38]"
          />
        </div>
        <select
          aria-label="Filter by media type"
          value={typeFilter}
          onChange={(e) => {
            setPage(1);
            setTypeFilter(e.target.value);
          }}
          className="rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3 py-2 text-sm text-[#0D1F38]"
        >
          <option value="">All Types</option>
          <option value="IMAGE">Images</option>
          <option value="SVG">SVG</option>
          <option value="VIDEO">Videos</option>
          <option value="DOCUMENT">Documents (PDF)</option>
        </select>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="rounded-2xl border border-[#E5DED2] bg-white p-8 text-center text-xs text-[#777168]">
          Loading Media Library...
        </div>
      ) : !data || data.items.length === 0 ? (
        <div className="rounded-2xl border border-[#E5DED2] bg-white p-8 text-center text-xs text-[#777168]">
          No media assets found. Upload an image, video, or PDF to begin.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((asset) => {
            const isImage =
              asset.mediaType === 'IMAGE' || asset.mediaType === 'SVG';
            return (
              <article
                key={asset.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-[#E5DED2] bg-white shadow-xs"
              >
                <div className="flex aspect-[16/9] w-full items-center justify-center bg-[#FAF8F3]">
                  {isImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={asset.previewUrl}
                      alt={asset.altText || asset.fileName}
                      className="h-full w-full object-cover"
                    />
                  ) : asset.mediaType === 'VIDEO' ? (
                    <Film className="h-10 w-10 text-[#0D1F38]" />
                  ) : (
                    <FileText className="h-10 w-10 text-[#8A6E42]" />
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-[#0D1F38]">
                        {asset.fileName}
                      </p>
                      <span className="shrink-0 rounded-full bg-[#FAF8F3] px-2 py-0.5 text-[10px] font-semibold text-[#555049]">
                        {asset.mediaType}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-[#777168]">
                      {asset.mimeType} · {formatBytes(asset.sizeBytes)}
                    </p>

                    <div className="mt-3 rounded-xl border border-[#EFE9DE] bg-[#FAF8F3] p-2.5">
                      <p className="flex items-center gap-1.5 text-[11px] font-semibold text-[#0D1F38]">
                        <Link2 className="h-3.5 w-3.5 text-[#B79A6B]" />
                        <span>
                          {asset.usageCount === 0
                            ? 'Unused (safe to delete)'
                            : `Referenced by ${asset.usageCount} CMS record(s)`}
                        </span>
                      </p>
                      {asset.references.length > 0 && (
                        <ul className="mt-1.5 space-y-1 text-[11px] text-[#555049]">
                          {asset.references.slice(0, 3).map((ref) => (
                            <li key={`${ref.type}-${ref.id}`} className="truncate">
                              • {ref.label}
                            </li>
                          ))}
                          {asset.references.length > 3 && (
                            <li className="text-[#777168]">
                              +{asset.references.length - 3} more
                            </li>
                          )}
                        </ul>
                      )}
                    </div>
                  </div>

                  {canAdmin && (
                    <div className="mt-4 flex items-center justify-end border-t border-[#F0EBE2] pt-3">
                      <button
                        type="button"
                        disabled={!asset.canDelete}
                        title={
                          asset.canDelete
                            ? 'Delete unused asset'
                            : 'Cannot delete asset currently in use'
                        }
                        onClick={() => void handleDelete(asset)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#F0C8CE] px-3 py-1.5 text-xs font-medium text-[#8B2635] hover:bg-[#FDF2F4] disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>
                          {asset.canDelete ? 'Delete' : 'In Use (Locked)'}
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
