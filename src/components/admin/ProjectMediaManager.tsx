'use client';

import {
  ArrowDown,
  ArrowUp,
  Eye,
  FileText,
  Film,
  GripVertical,
  Image as ImageIcon,
  Link2,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type {
  MediaOption,
  ProjectDocumentItem,
  ProjectGalleryItemData,
  ProjectVideoItem,
  ProjectVideoSourceType,
} from '@/lib/admin/types';
import { extractYouTubeVideoId, resolveAdminMediaUrl } from '@/lib/admin/youtube';
import { ProjectVideoPreview } from './ProjectVideoPreview';

interface ProjectMediaManagerProps {
  projectId: string;
  canEdit: boolean;
  mediaOptions: MediaOption[];
  onMediaOptionAdded: (asset: MediaOption) => void;
  coverMediaId: string;
  onCoverMediaIdChange: (id: string) => void;
  galleryItems: ProjectGalleryItemData[];
  onGalleryItemsChange: (items: ProjectGalleryItemData[]) => void;
  videos: ProjectVideoItem[];
  onVideosChange: (items: ProjectVideoItem[]) => void;
  documents: ProjectDocumentItem[];
  onDocumentsChange: (items: ProjectDocumentItem[]) => void;
  onSaveGallery: () => Promise<void>;
  onSaveVideos: () => Promise<void>;
  onSaveDocuments: () => Promise<void>;
  saving: boolean;
  onError: (msg: string) => void;
  onNotice: (msg: string) => void;
}

export function ProjectMediaManager({
  canEdit,
  mediaOptions,
  onMediaOptionAdded,
  coverMediaId,
  onCoverMediaIdChange,
  galleryItems,
  onGalleryItemsChange,
  videos,
  onVideosChange,
  documents,
  onDocumentsChange,
  onSaveGallery,
  onSaveVideos,
  onSaveDocuments,
  saving,
  onError,
  onNotice,
}: ProjectMediaManagerProps) {
  const [uploadingTarget, setUploadingTarget] = useState<string | null>(null);
  const [externalImageUrl, setExternalImageUrl] = useState('');
  const [externalImageTarget, setExternalImageTarget] = useState<'cover' | 'gallery'>(
    'gallery',
  );
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [galleryPreviewOpen, setGalleryPreviewOpen] = useState(false);

  const imageOptions = mediaOptions.filter(
    (m) => m.mediaType === 'IMAGE' || m.mediaType === 'SVG',
  );
  const videoOptions = mediaOptions.filter((m) => m.mediaType === 'VIDEO');
  const documentOptions = mediaOptions.filter((m) => m.mediaType === 'DOCUMENT');

  const coverAsset = imageOptions.find((m) => m.id === coverMediaId) ?? null;

  async function uploadFile(file: File, target: string): Promise<MediaOption | null> {
    setUploadingTarget(target);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/admin/projects/media/upload', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(errBody.message || 'Upload failed.');
      }
      const asset = (await res.json()) as MediaOption;
      onMediaOptionAdded(asset);
      onNotice(`Uploaded "${asset.fileName}". Save draft to persist project association.`);
      return asset;
    } catch (err) {
      onError(err instanceof Error ? err.message : 'File upload failed.');
      return null;
    } finally {
      setUploadingTarget(null);
    }
  }

  async function addExternalImage() {
    const trimmed = externalImageUrl.trim();
    if (!trimmed) {
      onError('Please enter an image URL.');
      return;
    }
    setUploadingTarget('external-image');
    try {
      const res = await fetch('/api/admin/projects/media/external-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: trimmed, mediaType: 'IMAGE' }),
      });
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(errBody.message || 'Invalid image URL.');
      }
      const asset = (await res.json()) as MediaOption;
      onMediaOptionAdded(asset);
      if (externalImageTarget === 'cover') {
        onCoverMediaIdChange(asset.id);
      } else {
        onGalleryItemsChange([
          ...galleryItems,
          {
            mediaId: asset.id,
            altText: asset.altText ?? '',
            caption: '',
            sortOrder: galleryItems.length,
            media: asset,
          },
        ]);
      }
      setExternalImageUrl('');
      onNotice('External image registered. Save draft to persist association.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to register external image.');
    } finally {
      setUploadingTarget(null);
    }
  }

  function moveGalleryItem(fromIndex: number, toIndex: number) {
    if (toIndex < 0 || toIndex >= galleryItems.length || fromIndex === toIndex) return;
    const next = [...galleryItems];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    onGalleryItemsChange(next.map((item, idx) => ({ ...item, sortOrder: idx })));
  }

  function addDefaultVideo(sourceType: ProjectVideoSourceType = 'YOUTUBE') {
    onVideosChange([
      ...videos,
      {
        mediaId: sourceType === 'UPLOADED' ? (videoOptions[0]?.id ?? null) : null,
        sourceType,
        title: '',
        videoUrl: sourceType === 'UPLOADED' ? (videoOptions[0]?.publicUrl ?? '') : '',
        youtubeVideoId: null,
        autoplay: true,
        muted: true,
        loop: true,
        startSeconds: 0,
        durationSeconds: 10,
        showControls: false,
        sortOrder: videos.length,
      },
    ]);
  }

  function addDefaultDocument() {
    onDocumentsChange([
      ...documents,
      {
        mediaId: null,
        title: '',
        downloadLabel: 'Download Brochure',
        documentUrl: '',
        isVisible: true,
        sortOrder: documents.length,
      },
    ]);
  }

  return (
    <div className="space-y-8">
      {/* 1. Cover Image */}
      <section className="space-y-4 rounded-2xl border border-[#E5DED2] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-[#B79A6B]" />
            <h2 className="text-base font-semibold text-[#0D1F38]">Cover Image</h2>
          </div>
          {canEdit && coverMediaId && (
            <button
              type="button"
              onClick={() => onCoverMediaIdChange('')}
              className="text-xs font-medium text-[#8B2635] hover:underline"
            >
              Remove Cover Image
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="overflow-hidden rounded-xl border border-[#E5DED2] bg-[#FAF8F3]">
            {coverAsset ? (
              <img
                src={resolveAdminMediaUrl(coverAsset.publicUrl)}
                alt={coverAsset.altText || coverAsset.fileName}
                className="h-48 w-full object-contain"
              />
            ) : (
              <div className="flex h-48 items-center justify-center text-xs text-[#777168]">
                No cover image selected
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="project-cover-select"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Select from Media Library
              </label>
              <select
                id="project-cover-select"
                disabled={!canEdit}
                value={coverMediaId}
                onChange={(e) => onCoverMediaIdChange(e.target.value)}
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3 py-2 text-sm text-[#0D1F38]"
              >
                <option value="">None selected</option>
                {imageOptions.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fileName}
                  </option>
                ))}
              </select>
            </div>

            {canEdit && (
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E5DED2] bg-white px-3.5 py-2 text-xs font-semibold text-[#0D1F38] hover:border-[#B79A6B]">
                <Upload className="h-3.5 w-3.5" />
                <span>
                  {uploadingTarget === 'cover'
                    ? 'Uploading original image...'
                    : 'Upload Cover Image (Original)'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/svg+xml"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) {
                      void uploadFile(file, 'cover').then((asset) => {
                        if (asset) onCoverMediaIdChange(asset.id);
                      });
                    }
                  }}
                />
              </label>
            )}
          </div>
        </div>
      </section>

      {/* 2. Project Gallery */}
      <section className="space-y-4 rounded-2xl border border-[#E5DED2] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#0D1F38]">
              Project Gallery ({galleryItems.length})
            </h2>
            <p className="text-xs text-[#777168]">
              Drag and drop rows to reorder gallery images. Originals are preserved untouched.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {galleryItems.length > 0 && (
              <button
                type="button"
                onClick={() => setGalleryPreviewOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DED2] px-3 py-1.5 text-xs font-semibold text-[#0D1F38] hover:border-[#B79A6B]"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Preview Gallery</span>
              </button>
            )}
            {canEdit && (
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E5DED2] px-3 py-1.5 text-xs font-semibold text-[#0D1F38] hover:border-[#B79A6B]">
                <Upload className="h-3.5 w-3.5" />
                <span>
                  {uploadingTarget === 'gallery' ? 'Uploading...' : 'Upload Image'}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/svg+xml"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) {
                      void uploadFile(file, 'gallery').then((asset) => {
                        if (asset) {
                          onGalleryItemsChange([
                            ...galleryItems,
                            {
                              mediaId: asset.id,
                              altText: '',
                              caption: '',
                              sortOrder: galleryItems.length,
                              media: asset,
                            },
                          ]);
                        }
                      });
                    }
                  }}
                />
              </label>
            )}
            {canEdit && imageOptions.length > 0 && (
              <button
                type="button"
                onClick={() =>
                  onGalleryItemsChange([
                    ...galleryItems,
                    {
                      mediaId: imageOptions[0].id,
                      altText: imageOptions[0].altText ?? '',
                      caption: '',
                      sortOrder: galleryItems.length,
                      media: imageOptions[0],
                    },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-xl border border-[#E5DED2] px-3 py-1.5 text-xs font-semibold text-[#0D1F38] hover:border-[#B79A6B]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add from Library</span>
              </button>
            )}
          </div>
        </div>

        {/* External Image URL Input */}
        {canEdit && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#E5DED2] bg-[#FAF8F3] p-3">
            <Link2 className="h-4 w-4 text-[#777168]" />
            <input
              type="url"
              aria-label="External image URL"
              placeholder="https://... external image URL"
              value={externalImageUrl}
              onChange={(e) => setExternalImageUrl(e.target.value)}
              className="min-w-[220px] flex-1 rounded-lg border border-[#E5DED2] bg-white px-3 py-1.5 text-sm text-[#0D1F38]"
            />
            <select
              aria-label="External image target"
              value={externalImageTarget}
              onChange={(e) =>
                setExternalImageTarget(e.target.value as 'cover' | 'gallery')
              }
              className="rounded-lg border border-[#E5DED2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0D1F38]"
            >
              <option value="gallery">Add to Gallery</option>
              <option value="cover">Set as Cover</option>
            </select>
            <button
              type="button"
              disabled={uploadingTarget === 'external-image'}
              onClick={() => void addExternalImage()}
              className="rounded-lg bg-[#0D1F38] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#163156] disabled:opacity-50"
            >
              Add Image URL
            </button>
          </div>
        )}

        {galleryItems.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#777168]">
            No gallery images associated yet.
          </p>
        ) : (
          <div className="space-y-3">
            {galleryItems.map((item, idx) => {
              const asset =
                item.media || imageOptions.find((m) => m.id === item.mediaId) || null;
              return (
                <div
                  key={`${item.mediaId}-${idx}`}
                  draggable={canEdit}
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIndex !== null) {
                      moveGalleryItem(dragIndex, idx);
                      setDragIndex(null);
                    }
                  }}
                  className="grid grid-cols-1 items-center gap-3 rounded-xl border border-[#E5DED2] bg-[#FAF8F3] p-3 md:grid-cols-[auto_72px_1fr_1fr_1fr_auto]"
                >
                  <div className="flex items-center gap-1 text-[#777168]">
                    <GripVertical className="h-4 w-4 cursor-grab" />
                    <span className="text-xs font-semibold">{idx + 1}</span>
                  </div>

                  <div className="h-14 w-18 overflow-hidden rounded-lg border border-[#E5DED2] bg-white">
                    {asset ? (
                      <img
                        src={resolveAdminMediaUrl(asset.publicUrl)}
                        alt={item.altText || asset.fileName}
                        className="h-full w-full object-cover"
                      />
                    ) : null}
                  </div>

                  <select
                    disabled={!canEdit}
                    aria-label={`Gallery item ${idx + 1} asset`}
                    value={item.mediaId}
                    onChange={(e) => {
                      const nextAsset = imageOptions.find((m) => m.id === e.target.value);
                      onGalleryItemsChange(
                        galleryItems.map((g, i) =>
                          i === idx
                            ? { ...g, mediaId: e.target.value, media: nextAsset }
                            : g,
                        ),
                      );
                    }}
                    className="rounded-lg border border-[#E5DED2] bg-white px-2.5 py-1.5 text-sm"
                  >
                    {imageOptions.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.fileName}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    disabled={!canEdit}
                    placeholder="Alt text"
                    value={item.altText ?? ''}
                    onChange={(e) =>
                      onGalleryItemsChange(
                        galleryItems.map((g, i) =>
                          i === idx ? { ...g, altText: e.target.value } : g,
                        ),
                      )
                    }
                    className="rounded-lg border border-[#E5DED2] bg-white px-2.5 py-1.5 text-sm"
                  />

                  <input
                    type="text"
                    disabled={!canEdit}
                    placeholder="Caption"
                    value={item.caption ?? ''}
                    onChange={(e) =>
                      onGalleryItemsChange(
                        galleryItems.map((g, i) =>
                          i === idx ? { ...g, caption: e.target.value } : g,
                        ),
                      )
                    }
                    className="rounded-lg border border-[#E5DED2] bg-white px-2.5 py-1.5 text-sm"
                  />

                  {canEdit && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Move gallery item ${idx + 1} up`}
                        disabled={idx === 0}
                        onClick={() => moveGalleryItem(idx, idx - 1)}
                        className="rounded-lg p-1.5 text-[#0D1F38] hover:bg-white disabled:opacity-30"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Move gallery item ${idx + 1} down`}
                        disabled={idx === galleryItems.length - 1}
                        onClick={() => moveGalleryItem(idx, idx + 1)}
                        className="rounded-lg p-1.5 text-[#0D1F38] hover:bg-white disabled:opacity-30"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Remove gallery item ${idx + 1}`}
                        onClick={() =>
                          onGalleryItemsChange(
                            galleryItems
                              .filter((_, i) => i !== idx)
                              .map((g, i) => ({ ...g, sortOrder: i })),
                          )
                        }
                        className="rounded-lg p-1.5 text-[#8B2635] hover:bg-[#8B2635]/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {canEdit && (
          <div className="flex justify-end border-t border-[#E5DED2] pt-4">
            <button
              type="button"
              disabled={saving}
              onClick={() => void onSaveGallery()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0D1F38] px-5 py-2.5 text-sm font-semibold text-[#FAF8F3] hover:bg-[#163156] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Cover & Gallery Draft'}</span>
            </button>
          </div>
        )}
      </section>

      {/* 3. Project Videos */}
      <section className="space-y-4 rounded-2xl border border-[#E5DED2] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Film className="h-4 w-4 text-[#B79A6B]" />
            <div>
              <h2 className="text-base font-semibold text-[#0D1F38]">
                Project Videos ({videos.length})
              </h2>
              <p className="text-xs text-[#777168]">
                Defaults: Autoplay, Muted, Loop, Start 0s, 10s segment loop.
              </p>
            </div>
          </div>

          {canEdit && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => addDefaultVideo('YOUTUBE')}
                className="inline-flex items-center gap-1 rounded-xl border border-[#E5DED2] px-3 py-1.5 text-xs font-semibold text-[#0D1F38] hover:border-[#B79A6B]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add YouTube / URL Video</span>
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E5DED2] px-3 py-1.5 text-xs font-semibold text-[#0D1F38] hover:border-[#B79A6B]">
                <Upload className="h-3.5 w-3.5" />
                <span>
                  {uploadingTarget === 'video' ? 'Uploading...' : 'Upload Video'}
                </span>
                <input
                  type="file"
                  accept="video/mp4,video/webm"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) {
                      void uploadFile(file, 'video').then((asset) => {
                        if (asset) {
                          onVideosChange([
                            ...videos,
                            {
                              mediaId: asset.id,
                              sourceType: 'UPLOADED',
                              title: asset.fileName,
                              videoUrl: asset.publicUrl,
                              youtubeVideoId: null,
                              autoplay: true,
                              muted: true,
                              loop: true,
                              startSeconds: 0,
                              durationSeconds: 10,
                              showControls: false,
                              sortOrder: videos.length,
                            },
                          ]);
                        }
                      });
                    }
                  }}
                />
              </label>
            </div>
          )}
        </div>

        {videos.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#777168]">
            No project videos configured yet.
          </p>
        ) : (
          <div className="space-y-5">
            {videos.map((video, idx) => {
              const ytId =
                video.sourceType === 'YOUTUBE'
                  ? extractYouTubeVideoId(video.videoUrl)
                  : null;
              const isYtInvalid =
                video.sourceType === 'YOUTUBE' &&
                video.videoUrl.trim().length > 0 &&
                !ytId;

              return (
                <div
                  key={idx}
                  className="grid grid-cols-1 gap-5 rounded-xl border border-[#E5DED2] bg-[#FAF8F3] p-4 lg:grid-cols-2"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#555049]">
                        Video #{idx + 1}
                      </span>
                      {canEdit && (
                        <button
                          type="button"
                          aria-label={`Remove video ${idx + 1}`}
                          onClick={() =>
                            onVideosChange(videos.filter((_, i) => i !== idx))
                          }
                          className="rounded-lg p-1 text-[#8B2635] hover:bg-[#8B2635]/10"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <select
                        disabled={!canEdit}
                        aria-label={`Video ${idx + 1} source type`}
                        value={video.sourceType}
                        onChange={(e) => {
                          const nextType = e.target.value as ProjectVideoSourceType;
                          onVideosChange(
                            videos.map((v, i) =>
                              i === idx
                                ? {
                                    ...v,
                                    sourceType: nextType,
                                    youtubeVideoId:
                                      nextType === 'YOUTUBE'
                                        ? extractYouTubeVideoId(v.videoUrl)
                                        : null,
                                  }
                                : v,
                            ),
                          );
                        }}
                        className="rounded-lg border border-[#E5DED2] bg-white px-3 py-2 text-sm"
                      >
                        <option value="YOUTUBE">YouTube URL</option>
                        <option value="DIRECT_URL">Direct MP4 / WebM URL</option>
                        <option value="UPLOADED">Uploaded Video</option>
                      </select>

                      <input
                        type="text"
                        disabled={!canEdit}
                        placeholder="Title (optional)"
                        value={video.title ?? ''}
                        onChange={(e) =>
                          onVideosChange(
                            videos.map((v, i) =>
                              i === idx ? { ...v, title: e.target.value } : v,
                            ),
                          )
                        }
                        className="rounded-lg border border-[#E5DED2] bg-white px-3 py-2 text-sm"
                      />
                    </div>

                    {video.sourceType === 'UPLOADED' ? (
                      <select
                        disabled={!canEdit}
                        value={video.mediaId ?? ''}
                        onChange={(e) => {
                          const asset = videoOptions.find((m) => m.id === e.target.value);
                          onVideosChange(
                            videos.map((v, i) =>
                              i === idx
                                ? {
                                    ...v,
                                    mediaId: e.target.value || null,
                                    videoUrl: asset?.publicUrl ?? '',
                                  }
                                : v,
                            ),
                          );
                        }}
                        className="w-full rounded-lg border border-[#E5DED2] bg-white px-3 py-2 text-sm"
                      >
                        <option value="">Select uploaded video</option>
                        {videoOptions.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.fileName}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <div>
                        <input
                          type="url"
                          disabled={!canEdit}
                          aria-label={`Video ${idx + 1} URL`}
                          placeholder={
                            video.sourceType === 'YOUTUBE'
                              ? 'https://www.youtube.com/watch?v=...'
                              : 'https://.../video.mp4'
                          }
                          value={video.videoUrl}
                          onChange={(e) => {
                            const url = e.target.value;
                            onVideosChange(
                              videos.map((v, i) =>
                                i === idx
                                  ? {
                                      ...v,
                                      videoUrl: url,
                                      youtubeVideoId:
                                        v.sourceType === 'YOUTUBE'
                                          ? extractYouTubeVideoId(url)
                                          : null,
                                    }
                                  : v,
                              ),
                            );
                          }}
                          className="w-full rounded-lg border border-[#E5DED2] bg-white px-3 py-2 text-sm"
                        />
                        {isYtInvalid && (
                          <p className="mt-1 text-xs text-[#8B2635]">
                            Enter a valid YouTube watch, share, shorts, or embed URL.
                          </p>
                        )}
                        {ytId && (
                          <p className="mt-1 text-xs text-[#1F6B4E]">
                            YouTube ID: {ytId}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <label className="text-xs text-[#555049]">
                        <span className="mb-1 block font-semibold">Start (s)</span>
                        <input
                          type="number"
                          min={0}
                          disabled={!canEdit}
                          value={video.startSeconds}
                          onChange={(e) =>
                            onVideosChange(
                              videos.map((v, i) =>
                                i === idx
                                  ? { ...v, startSeconds: Math.max(0, Number(e.target.value) || 0) }
                                  : v,
                              ),
                            )
                          }
                          className="w-full rounded-lg border border-[#E5DED2] bg-white px-2.5 py-1.5 text-sm"
                        />
                      </label>
                      <label className="text-xs text-[#555049]">
                        <span className="mb-1 block font-semibold">Duration (s)</span>
                        <input
                          type="number"
                          min={1}
                          disabled={!canEdit}
                          value={video.durationSeconds ?? ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            onVideosChange(
                              videos.map((v, i) =>
                                i === idx
                                  ? {
                                      ...v,
                                      durationSeconds: val ? Math.max(1, Number(val)) : null,
                                    }
                                  : v,
                              ),
                            );
                          }}
                          className="w-full rounded-lg border border-[#E5DED2] bg-white px-2.5 py-1.5 text-sm"
                        />
                      </label>
                    </div>

                    <div className="flex flex-wrap gap-4 text-xs text-[#0D1F38]">
                      {(
                        [
                          { key: 'autoplay', label: 'Autoplay' },
                          { key: 'muted', label: 'Muted' },
                          { key: 'loop', label: 'Loop' },
                          { key: 'showControls', label: 'Show Controls' },
                        ] as const
                      ).map((opt) => (
                        <label key={opt.key} className="inline-flex items-center gap-1.5">
                          <input
                            type="checkbox"
                            disabled={!canEdit}
                            checked={video[opt.key]}
                            onChange={(e) =>
                              onVideosChange(
                                videos.map((v, i) =>
                                  i === idx ? { ...v, [opt.key]: e.target.checked } : v,
                                ),
                              )
                            }
                          />
                          <span>{opt.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <ProjectVideoPreview video={video} />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {canEdit && (
          <div className="flex justify-end border-t border-[#E5DED2] pt-4">
            <button
              type="button"
              disabled={saving}
              onClick={() => void onSaveVideos()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0D1F38] px-5 py-2.5 text-sm font-semibold text-[#FAF8F3] hover:bg-[#163156] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Videos Draft'}</span>
            </button>
          </div>
        )}
      </section>

      {/* 4. Brochures / Documents */}
      <section className="space-y-4 rounded-2xl border border-[#E5DED2] bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-[#B79A6B]" />
            <h2 className="text-base font-semibold text-[#0D1F38]">
              Brochures &amp; Documents ({documents.length})
            </h2>
          </div>

          {canEdit && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={addDefaultDocument}
                className="inline-flex items-center gap-1 rounded-xl border border-[#E5DED2] px-3 py-1.5 text-xs font-semibold text-[#0D1F38] hover:border-[#B79A6B]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add External PDF</span>
              </button>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E5DED2] px-3 py-1.5 text-xs font-semibold text-[#0D1F38] hover:border-[#B79A6B]">
                <Upload className="h-3.5 w-3.5" />
                <span>
                  {uploadingTarget === 'document' ? 'Uploading...' : 'Upload PDF'}
                </span>
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = '';
                    if (file) {
                      void uploadFile(file, 'document').then((asset) => {
                        if (asset) {
                          onDocumentsChange([
                            ...documents,
                            {
                              mediaId: asset.id,
                              title: asset.fileName.replace(/\.pdf$/i, ''),
                              downloadLabel: 'Download Brochure',
                              documentUrl: asset.publicUrl,
                              isVisible: true,
                              sortOrder: documents.length,
                            },
                          ]);
                        }
                      });
                    }
                  }}
                />
              </label>
            </div>
          )}
        </div>

        {documents.length === 0 ? (
          <p className="py-6 text-center text-sm text-[#777168]">
            No brochures or PDF documents attached yet.
          </p>
        ) : (
          <div className="space-y-3">
            {documents.map((doc, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 items-center gap-3 rounded-xl border border-[#E5DED2] bg-[#FAF8F3] p-3 md:grid-cols-[1fr_1fr_1.4fr_auto_auto]"
              >
                <input
                  type="text"
                  disabled={!canEdit}
                  placeholder="Document title"
                  value={doc.title}
                  onChange={(e) =>
                    onDocumentsChange(
                      documents.map((d, i) =>
                        i === idx ? { ...d, title: e.target.value } : d,
                      ),
                    )
                  }
                  className="rounded-lg border border-[#E5DED2] bg-white px-3 py-1.5 text-sm"
                />
                <input
                  type="text"
                  disabled={!canEdit}
                  placeholder="Download label"
                  value={doc.downloadLabel}
                  onChange={(e) =>
                    onDocumentsChange(
                      documents.map((d, i) =>
                        i === idx ? { ...d, downloadLabel: e.target.value } : d,
                      ),
                    )
                  }
                  className="rounded-lg border border-[#E5DED2] bg-white px-3 py-1.5 text-sm"
                />
                <input
                  type="url"
                  disabled={!canEdit}
                  placeholder="PDF URL"
                  value={doc.documentUrl}
                  onChange={(e) =>
                    onDocumentsChange(
                      documents.map((d, i) =>
                        i === idx ? { ...d, documentUrl: e.target.value } : d,
                      ),
                    )
                  }
                  className="rounded-lg border border-[#E5DED2] bg-white px-3 py-1.5 text-sm"
                />
                <label className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D1F38]">
                  <input
                    type="checkbox"
                    disabled={!canEdit}
                    checked={doc.isVisible}
                    onChange={(e) =>
                      onDocumentsChange(
                        documents.map((d, i) =>
                          i === idx ? { ...d, isVisible: e.target.checked } : d,
                        ),
                      )
                    }
                  />
                  <span>Visible</span>
                </label>
                {canEdit && (
                  <button
                    type="button"
                    aria-label={`Remove document ${idx + 1}`}
                    onClick={() =>
                      onDocumentsChange(documents.filter((_, i) => i !== idx))
                    }
                    className="rounded-lg p-1.5 text-[#8B2635] hover:bg-[#8B2635]/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
            {documentOptions.length > 0 && (
              <p className="text-xs text-[#777168]">
                Uploaded PDFs in repository: {documentOptions.length}
              </p>
            )}
          </div>
        )}

        {canEdit && (
          <div className="flex justify-end border-t border-[#E5DED2] pt-4">
            <button
              type="button"
              disabled={saving}
              onClick={() => void onSaveDocuments()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0D1F38] px-5 py-2.5 text-sm font-semibold text-[#FAF8F3] hover:bg-[#163156] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Documents Draft'}</span>
            </button>
          </div>
        )}
      </section>

      {/* Gallery Preview Modal */}
      {galleryPreviewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1F38]/60 p-4 backdrop-blur-xs">
          <div className="max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[#E5DED2] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5DED2] pb-3">
              <h3 className="text-base font-semibold text-[#0D1F38]">
                Gallery Preview ({galleryItems.length} images)
              </h3>
              <button
                type="button"
                aria-label="Close gallery preview"
                onClick={() => setGalleryPreviewOpen(false)}
                className="rounded-lg p-1.5 text-[#777168] hover:bg-[#FAF8F3]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {galleryItems.map((item, idx) => {
                const asset =
                  item.media || imageOptions.find((m) => m.id === item.mediaId) || null;
                return (
                  <figure
                    key={idx}
                    className="overflow-hidden rounded-xl border border-[#E5DED2] bg-[#FAF8F3]"
                  >
                    {asset && (
                      <img
                        src={resolveAdminMediaUrl(asset.publicUrl)}
                        alt={item.altText || asset.fileName}
                        className="h-48 w-full object-contain"
                      />
                    )}
                    <figcaption className="p-2.5 text-xs text-[#555049]">
                      {item.caption || item.altText || asset?.fileName}
                    </figcaption>
                  </figure>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
