'use client';

import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, Eye, Save, Send, Video } from 'lucide-react';
import type {
  AdminTestimonialItem,
  SeoMediaOption,
  TestimonialType,
} from '@/lib/admin/types';
import { MediaPicker } from '@/components/admin/MediaPicker';

function extractClientYouTubeId(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '');
    let id: string | null = null;
    if (host === 'youtu.be') {
      id = parsed.pathname.split('/').filter(Boolean)[0] ?? null;
    } else if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'youtube-nocookie.com'
    ) {
      if (parsed.pathname === '/watch') id = parsed.searchParams.get('v');
      else if (parsed.pathname.startsWith('/shorts/'))
        id = parsed.pathname.split('/')[2] ?? null;
      else if (parsed.pathname.startsWith('/embed/'))
        id = parsed.pathname.split('/')[2] ?? null;
    }
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export interface TestimonialFormPayload {
  customerName: string;
  designation: string | null;
  customerLocation: string | null;
  projectId: string | null;
  projectName: string | null;
  quote: string;
  testimonialType: TestimonialType;
  photoMediaId: string | null;
  videoUrl: string | null;
  videoThumbnailMediaId: string | null;
  isFeatured: boolean;
  sortOrder: number;
  consentGiven: boolean;
  consentSource: string | null;
}

interface TestimonialEditorProps {
  initialItem: AdminTestimonialItem | null;
  projects: Array<{ id: string; name: string; slug: string; publishStatus: string }>;
  mediaOptions: SeoMediaOption[];
  canEdit: boolean;
  saving: boolean;
  onSaveDraft: (payload: TestimonialFormPayload, publishAfter?: boolean) => Promise<void>;
  onCancel: () => void;
}

export function TestimonialEditor({
  initialItem,
  projects,
  mediaOptions,
  canEdit,
  saving,
  onSaveDraft,
  onCancel,
}: TestimonialEditorProps) {
  const [customerName, setCustomerName] = useState(initialItem?.customerName ?? '');
  const [designation, setDesignation] = useState(initialItem?.designation ?? '');
  const [customerLocation, setCustomerLocation] = useState(
    initialItem?.customerLocation ?? '',
  );
  const [projectId, setProjectId] = useState(initialItem?.projectId ?? '');
  const [projectName, setProjectName] = useState(initialItem?.projectName ?? '');
  const [quote, setQuote] = useState(initialItem?.quote ?? '');
  const [testimonialType, setTestimonialType] = useState<TestimonialType>(
    initialItem?.testimonialType ?? 'TEXT',
  );
  const [photoMediaId, setPhotoMediaId] = useState(initialItem?.photoMediaId ?? '');
  const [videoUrl, setVideoUrl] = useState(initialItem?.videoUrl ?? '');
  const [videoThumbnailMediaId, setVideoThumbnailMediaId] = useState(
    initialItem?.videoThumbnailMediaId ?? '',
  );
  const [isFeatured, setIsFeatured] = useState(initialItem?.isFeatured ?? false);
  const [sortOrder, setSortOrder] = useState(initialItem?.sortOrder ?? 0);
  const [consentGiven, setConsentGiven] = useState(initialItem?.consentGiven ?? false);
  const [consentSource, setConsentSource] = useState(initialItem?.consentSource ?? '');

  const [dirty, setDirty] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [pickerTarget, setPickerTarget] = useState<'photo' | 'thumbnail' | null>(
    null,
  );

  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const parsedYouTubeId =
    testimonialType === 'VIDEO' && videoUrl.trim()
      ? extractClientYouTubeId(videoUrl)
      : null;

  function buildPayload(): TestimonialFormPayload | null {
    setLocalError(null);
    if (customerName.trim().length < 2) {
      setLocalError('Customer name must be at least 2 characters.');
      return null;
    }
    if (quote.trim().length < 5) {
      setLocalError('Testimonial quote must be at least 5 characters.');
      return null;
    }
    if (testimonialType === 'VIDEO' && !parsedYouTubeId) {
      setLocalError(
        'Enter a valid YouTube URL (youtube.com/watch?v=, youtu.be/, shorts/, or embed/).',
      );
      return null;
    }
    return {
      customerName: customerName.trim(),
      designation: designation.trim() || null,
      customerLocation: customerLocation.trim() || null,
      projectId: projectId || null,
      projectName: projectName.trim() || null,
      quote: quote.trim(),
      testimonialType,
      photoMediaId: photoMediaId || null,
      videoUrl: testimonialType === 'VIDEO' ? videoUrl.trim() : null,
      videoThumbnailMediaId:
        testimonialType === 'VIDEO' ? videoThumbnailMediaId || null : null,
      isFeatured,
      sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
      consentGiven,
      consentSource: consentSource.trim() || null,
    };
  }

  async function handleSubmit(e: React.FormEvent, publishAfter = false) {
    e.preventDefault();
    const payload = buildPayload();
    if (!payload) return;
    if (publishAfter && !payload.consentGiven) {
      setLocalError('Customer consent must be confirmed before publishing.');
      return;
    }
    await onSaveDraft(payload, publishAfter);
    setDirty(false);
  }

  const selectedPhoto = mediaOptions.find((m) => m.id === photoMediaId)?.url;
  const selectedThumb =
    mediaOptions.find((m) => m.id === videoThumbnailMediaId)?.url ||
    (parsedYouTubeId
      ? `https://i.ytimg.com/vi/${parsedYouTubeId}/hqdefault.jpg`
      : null);

  return (
    <form
      onSubmit={(e) => void handleSubmit(e, false)}
      className="space-y-6 rounded-2xl border border-[#E5DED2] bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5DED2] pb-4">
        <div>
          <h2 className="text-lg font-semibold text-[#0D1F38]">
            {initialItem ? `Edit Testimonial: ${initialItem.customerName}` : 'New Testimonial'}
          </h2>
          <p className="mt-0.5 text-xs text-[#777168]">
            Status: {initialItem?.publishStatus ?? 'DRAFT (new testimonials start as Draft)'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {dirty && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#E5C996] bg-[#FDF7EC] px-3 py-1 text-xs font-medium text-[#8A6E42]">
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Unsaved changes</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => setShowPreview((p) => !p)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DED2] px-3 py-1.5 text-xs font-medium text-[#0D1F38] hover:border-[#B79A6B]"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{showPreview ? 'Hide Preview' : 'Preview'}</span>
          </button>
        </div>
      </div>

      {localError && (
        <div
          role="alert"
          className="rounded-xl border border-[#F0C8CE] bg-[#FDF2F4] px-4 py-3 text-xs font-medium text-[#8B2635]"
        >
          {localError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="test-customer-name"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
          >
            Customer Name *
          </label>
          <input
            id="test-customer-name"
            type="text"
            disabled={!canEdit}
            value={customerName}
            onChange={(e) => {
              setDirty(true);
              setCustomerName(e.target.value);
            }}
            className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
          />
        </div>

        <div>
          <label
            htmlFor="test-designation"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
          >
            Customer Designation
          </label>
          <input
            id="test-designation"
            type="text"
            disabled={!canEdit}
            value={designation}
            onChange={(e) => {
              setDirty(true);
              setDesignation(e.target.value);
            }}
            placeholder="e.g. Homeowner, Plot Investor"
            className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
          />
        </div>

        <div>
          <label
            htmlFor="test-location"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
          >
            Customer Location
          </label>
          <input
            id="test-location"
            type="text"
            disabled={!canEdit}
            value={customerLocation}
            onChange={(e) => {
              setDirty(true);
              setCustomerLocation(e.target.value);
            }}
            placeholder="e.g. Noida, Ahmedabad"
            className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
          />
        </div>

        <div>
          <label
            htmlFor="test-type"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
          >
            Testimonial Type
          </label>
          <select
            id="test-type"
            disabled={!canEdit}
            value={testimonialType}
            onChange={(e) => {
              setDirty(true);
              setTestimonialType(e.target.value as TestimonialType);
            }}
            className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
          >
            <option value="TEXT">Text Testimonial</option>
            <option value="IMAGE">Image Testimonial</option>
            <option value="VIDEO">YouTube Video Testimonial</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="test-project"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
          >
            Related Project
          </label>
          <select
            id="test-project"
            disabled={!canEdit}
            value={projectId}
            onChange={(e) => {
              setDirty(true);
              const val = e.target.value;
              setProjectId(val);
              const found = projects.find((p) => p.id === val);
              if (found) setProjectName(found.name);
            }}
            className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
          >
            <option value="">General / No Specific Project</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.publishStatus})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="test-photo"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
          >
            Customer Photo (Media Library)
          </label>
          <div className="flex gap-2">
            <select
              id="test-photo"
              disabled={!canEdit}
              value={photoMediaId}
              onChange={(e) => {
                setDirty(true);
                setPhotoMediaId(e.target.value);
              }}
              className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
            >
              <option value="">Default architectural portrait fallback</option>
              {mediaOptions.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.fileName}
                </option>
              ))}
            </select>
            {canEdit && (
              <button
                type="button"
                onClick={() => setPickerTarget('photo')}
                className="shrink-0 rounded-xl border border-[#E5DED2] bg-white px-3 py-2 text-xs font-medium text-[#0D1F38] hover:border-[#B79A6B]"
              >
                Browse
              </button>
            )}
          </div>
        </div>

        <MediaPicker
          isOpen={pickerTarget !== null}
          title={
            pickerTarget === 'thumbnail'
              ? 'Select Video Thumbnail'
              : 'Select Customer Photo'
          }
          mediaType="IMAGE"
          selectedIds={
            pickerTarget === 'thumbnail'
              ? videoThumbnailMediaId
                ? [videoThumbnailMediaId]
                : []
              : photoMediaId
                ? [photoMediaId]
                : []
          }
          onSelect={(assets) => {
            const chosen = assets[0];
            if (!chosen) return;
            setDirty(true);
            if (pickerTarget === 'thumbnail') {
              setVideoThumbnailMediaId(chosen.id);
            } else {
              setPhotoMediaId(chosen.id);
            }
          }}
          onClose={() => setPickerTarget(null)}
        />

        <div className="sm:col-span-2">
          <label
            htmlFor="test-quote"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
          >
            Testimonial Quote *
          </label>
          <textarea
            id="test-quote"
            rows={4}
            disabled={!canEdit}
            value={quote}
            onChange={(e) => {
              setDirty(true);
              setQuote(e.target.value);
            }}
            placeholder="Verified customer quote..."
            className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
          />
        </div>

        {testimonialType === 'VIDEO' && (
          <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#E5DED2] bg-[#FAF8F3]/60 p-4 sm:col-span-2 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#0D1F38]">
                <Video className="h-4 w-4 text-[#B79A6B]" />
                <span>YouTube Video Settings</span>
              </p>
            </div>
            <div>
              <label
                htmlFor="test-youtube-url"
                className="mb-1 block text-xs font-medium text-[#555049]"
              >
                YouTube URL *
              </label>
              <input
                id="test-youtube-url"
                type="url"
                disabled={!canEdit}
                value={videoUrl}
                onChange={(e) => {
                  setDirty(true);
                  setVideoUrl(e.target.value);
                }}
                placeholder="https://www.youtube.com/watch?v=..."
                className="w-full rounded-lg border border-[#E5DED2] bg-white px-3 py-2 text-sm text-[#0D1F38]"
              />
              {videoUrl.trim() && (
                <p
                  className={`mt-1 text-[11px] ${
                    parsedYouTubeId ? 'text-[#1F6B48]' : 'text-[#8B2635]'
                  }`}
                >
                  {parsedYouTubeId
                    ? `Validated YouTube ID: ${parsedYouTubeId}`
                    : 'Unsupported YouTube URL format.'}
                </p>
              )}
            </div>
            <div>
              <label
                htmlFor="test-video-thumb"
                className="mb-1 block text-xs font-medium text-[#555049]"
              >
                Video Thumbnail Override (Optional)
              </label>
              <select
                id="test-video-thumb"
                disabled={!canEdit}
                value={videoThumbnailMediaId}
                onChange={(e) => {
                  setDirty(true);
                  setVideoThumbnailMediaId(e.target.value);
                }}
                className="w-full rounded-lg border border-[#E5DED2] bg-white px-3 py-2 text-sm text-[#0D1F38]"
              >
                <option value="">Use YouTube thumbnail</option>
                {mediaOptions.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fileName}
                  </option>
                ))}
              </select>
            </div>

            {parsedYouTubeId && (
              <div className="sm:col-span-2">
                <p className="mb-2 text-xs font-medium text-[#555049]">
                  Admin YouTube Embed Preview (privacy-enhanced mode)
                </p>
                <div className="aspect-video w-full max-w-lg overflow-hidden rounded-xl border border-[#E5DED2] bg-black">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${parsedYouTubeId}?rel=0`}
                    title={`Video testimonial from ${customerName || 'customer'}`}
                    className="h-full w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    sandbox="allow-scripts allow-same-origin allow-presentation"
                  />
                </div>
              </div>
            )}
          </div>
        )}

        <div>
          <label
            htmlFor="test-sort-order"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
          >
            Display Order
          </label>
          <input
            id="test-sort-order"
            type="number"
            min={0}
            disabled={!canEdit}
            value={sortOrder}
            onChange={(e) => {
              setDirty(true);
              setSortOrder(Number(e.target.value) || 0);
            }}
            className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
          />
        </div>

        <div>
          <label
            htmlFor="test-consent-source"
            className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
          >
            Consent Source / Reference
          </label>
          <input
            id="test-consent-source"
            type="text"
            disabled={!canEdit}
            value={consentSource}
            onChange={(e) => {
              setDirty(true);
              setConsentSource(e.target.value);
            }}
            placeholder="e.g. Signed handover release form"
            className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
          />
        </div>

        <div className="flex flex-wrap gap-6 rounded-xl border border-[#E5DED2] p-4 sm:col-span-2">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0D1F38]">
            <input
              type="checkbox"
              disabled={!canEdit}
              checked={isFeatured}
              onChange={(e) => {
                setDirty(true);
                setIsFeatured(e.target.checked);
              }}
              className="h-4 w-4 rounded border-[#CFC6B8]"
            />
            <span>Featured testimonial</span>
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0D1F38]">
            <input
              type="checkbox"
              disabled={!canEdit}
              checked={consentGiven}
              onChange={(e) => {
                setDirty(true);
                setConsentGiven(e.target.checked);
              }}
              className="h-4 w-4 rounded border-[#CFC6B8]"
            />
            <span>
              Customer permission/consent verified for public publication *
            </span>
          </label>
        </div>
      </div>

      {showPreview && (
        <div className="rounded-xl border border-[#E5DED2] bg-[#FAF8F3] p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#0D1F38]">
            Card Preview
          </p>
          <div className="max-w-sm rounded-xl border border-[#E5DED2] bg-white p-5">
            {(selectedPhoto || selectedThumb) && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={selectedPhoto || selectedThumb || ''}
                alt={customerName || 'Customer'}
                className="mb-3 h-40 w-full rounded-lg object-cover"
              />
            )}
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#B79A6B]">
              {projectName || 'SKD Empire'}
            </p>
            <blockquote className="mt-2 text-sm italic text-[#0D1F38]">
              &ldquo;{quote || 'Testimonial quote preview...'}&rdquo;
            </blockquote>
            <p className="mt-3 text-xs font-semibold text-[#0D1F38]">
              {customerName || 'Customer Name'}
            </p>
            {(designation || customerLocation) && (
              <p className="text-[11px] text-[#777168]">
                {[designation, customerLocation].filter(Boolean).join(' · ')}
              </p>
            )}
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#E5DED2] pt-4">
        <button
          type="button"
          onClick={() => {
            if (dirty && !window.confirm('Discard unsaved testimonial changes?')) return;
            onCancel();
          }}
          className="rounded-xl border border-[#E5DED2] px-4 py-2 text-xs font-semibold text-[#555049] hover:bg-[#FAF8F3]"
        >
          Cancel
        </button>
        {canEdit && (
          <>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl border border-[#0D1F38] px-4 py-2 text-xs font-semibold text-[#0D1F38] hover:bg-[#FAF8F3] disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? 'Saving...' : 'Save Draft'}</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={(e) => void handleSubmit(e, true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0D1F38] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163156] disabled:opacity-60"
            >
              {initialItem?.publishStatus === 'PUBLISHED' ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              <span>Save &amp; Publish</span>
            </button>
          </>
        )}
      </div>
    </form>
  );
}
