'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, FileText, Film, Image as ImageIcon, Search, Upload, X } from 'lucide-react';
import type { AdminMediaAssetItem, MediaListResponse } from '@/lib/admin/types';

interface MediaPickerProps {
  isOpen: boolean;
  title?: string;
  mediaType?: 'IMAGE' | 'VIDEO' | 'DOCUMENT';
  multiple?: boolean;
  selectedIds?: string[];
  onSelect: (assets: AdminMediaAssetItem[]) => void;
  onClose: () => void;
}

export function MediaPicker({
  isOpen,
  title = 'Select from Media Library',
  mediaType,
  multiple = false,
  selectedIds = [],
  onSelect,
  onClose,
}: MediaPickerProps) {
  const [items, setItems] = useState<AdminMediaAssetItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>(selectedIds);

  const reloadAssets = useCallback(async () => {
    if (!isOpen) return;
    try {
      const params = new URLSearchParams({ pageSize: '50' });
      if (mediaType) params.set('mediaType', mediaType);
      if (search.trim()) params.set('search', search.trim());
      const res = await fetch(`/api/admin/media?${params.toString()}`);
      if (!res.ok) throw new Error('Failed to load media assets.');
      const data = (await res.json()) as MediaListResponse;
      setItems(data.items);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load media.');
    } finally {
      setLoading(false);
    }
  }, [isOpen, mediaType, search]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    const params = new URLSearchParams({ pageSize: '50' });
    if (mediaType) params.set('mediaType', mediaType);
    if (search.trim()) params.set('search', search.trim());

    fetch(`/api/admin/media?${params.toString()}`)
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to load media assets.');
        return (await res.json()) as MediaListResponse;
      })
      .then((data) => {
        if (cancelled) return;
        setItems(data.items);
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
  }, [isOpen, mediaType, search]);

  async function handleUpload(file: File | null) {
    if (!file) return;
    setUploading(true);
    setError(null);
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
      const created = (await res.json()) as AdminMediaAssetItem;
      await reloadAssets();
      if (multiple) {
        setPicked((prev) => [...prev, created.id]);
      } else {
        onSelect([created]);
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
    }
  }

  function togglePick(asset: AdminMediaAssetItem) {
    if (!multiple) {
      onSelect([asset]);
      onClose();
      return;
    }
    setPicked((prev) =>
      prev.includes(asset.id)
        ? prev.filter((id) => id !== asset.id)
        : [...prev, asset.id],
    );
  }

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1F38]/55 p-4"
    >
      <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#E5DED2] bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-[#E5DED2] bg-[#FAF8F3] px-5 py-4">
          <div>
            <h3 className="text-base font-semibold text-[#0D1F38]">{title}</h3>
            <p className="text-xs text-[#777168]">
              {multiple
                ? 'Select one or more assets from the SKD Empire Media Library.'
                : 'Click an asset to assign it, or upload a new file.'}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close media picker"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#555049] hover:bg-[#EFE9DE]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DED2] px-5 py-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777168]" />
            <input
              type="text"
              aria-label="Search media library"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search filename or alt text..."
              className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] py-2 pl-9 pr-3 text-sm text-[#0D1F38]"
            />
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#0D1F38] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163156]">
            <Upload className="h-3.5 w-3.5" />
            <span>{uploading ? 'Uploading...' : 'Upload New File'}</span>
            <input
              type="file"
              className="sr-only"
              disabled={uploading}
              onChange={(e) => void handleUpload(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>

        {error && (
          <div className="mx-5 mt-3 rounded-xl border border-[#F0C8CE] bg-[#FDF2F4] px-4 py-2 text-xs text-[#8B2635]">
            {error}
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <p className="py-10 text-center text-xs text-[#777168]">
              Loading media assets...
            </p>
          ) : items.length === 0 ? (
            <p className="py-10 text-center text-xs text-[#777168]">
              No matching media assets found. Upload a file to get started.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
              {items.map((asset) => {
                const isSelected = picked.includes(asset.id);
                const isImage =
                  asset.mediaType === 'IMAGE' || asset.mediaType === 'SVG';
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => togglePick(asset)}
                    className={`group relative flex flex-col overflow-hidden rounded-xl border text-left transition ${
                      isSelected
                        ? 'border-[#0D1F38] ring-2 ring-[#B79A6B]'
                        : 'border-[#E5DED2] hover:border-[#B79A6B]'
                    }`}
                  >
                    <div className="relative flex aspect-[4/3] w-full items-center justify-center bg-[#FAF8F3]">
                      {isImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={asset.previewUrl}
                          alt={asset.altText || asset.fileName}
                          className="h-full w-full object-cover"
                        />
                      ) : asset.mediaType === 'VIDEO' ? (
                        <Film className="h-8 w-8 text-[#0D1F38]" />
                      ) : asset.mediaType === 'DOCUMENT' ? (
                        <FileText className="h-8 w-8 text-[#8A6E42]" />
                      ) : (
                        <ImageIcon className="h-8 w-8 text-[#777168]" />
                      )}
                      {isSelected && (
                        <span className="absolute right-2 top-2 rounded-full bg-[#0D1F38] p-1 text-white">
                          <Check className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                    <div className="p-2.5">
                      <p className="truncate text-xs font-medium text-[#0D1F38]">
                        {asset.fileName}
                      </p>
                      <p className="mt-0.5 text-[10px] text-[#777168]">
                        {asset.mediaType} · {asset.usageCount} ref(s)
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {multiple && (
          <div className="flex items-center justify-between border-t border-[#E5DED2] bg-[#FAF8F3] px-5 py-3">
            <span className="text-xs text-[#777168]">
              {picked.length} asset(s) selected
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#E5DED2] bg-white px-4 py-2 text-xs font-semibold text-[#555049]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const chosen = items.filter((i) => picked.includes(i.id));
                  onSelect(chosen);
                  onClose();
                }}
                className="rounded-xl bg-[#0D1F38] px-4 py-2 text-xs font-semibold text-white"
              >
                Assign Selected
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
