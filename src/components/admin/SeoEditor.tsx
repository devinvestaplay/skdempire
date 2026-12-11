'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  Globe,
  Image as ImageIcon,
  Save,
  Share2,
} from 'lucide-react';
import type { SeoMediaOption } from '@/lib/admin/types';
import { MediaPicker } from '@/components/admin/MediaPicker';

export interface SeoEditorValues {
  siteName?: string;
  title: string;
  description: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImageMediaId: string | null;
  ogImageUrl: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterCard: 'summary' | 'summary_large_image';
  noIndex: boolean;
  noFollow: boolean;
}

interface SeoEditorProps {
  heading: string;
  subheading: string;
  previewPath: string;
  baseUrl: string;
  isGlobal?: boolean;
  initialValues: SeoEditorValues;
  mediaOptions: SeoMediaOption[];
  canEdit: boolean;
  saving: boolean;
  onSave: (values: SeoEditorValues) => Promise<void>;
  onCancel?: () => void;
}

function guidanceTone(len: number, min: number, max: number) {
  if (len === 0) return 'text-[#8B2635]';
  if (len >= min && len <= max) return 'text-[#1F6B48]';
  return 'text-[#8A6E42]';
}

export function SeoEditor({
  heading,
  subheading,
  previewPath,
  baseUrl,
  isGlobal = false,
  initialValues,
  mediaOptions,
  canEdit,
  saving,
  onSave,
  onCancel,
}: SeoEditorProps) {
  const [values, setValues] = useState<SeoEditorValues>(initialValues);
  const [dirty, setDirty] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  function updateField<K extends keyof SeoEditorValues>(
    key: K,
    value: SeoEditorValues[K],
  ) {
    setDirty(true);
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function handleSelectMedia(mediaId: string) {
    const found = mediaOptions.find((m) => m.id === mediaId);
    setDirty(true);
    setValues((prev) => ({
      ...prev,
      ogImageMediaId: mediaId || null,
      ogImageUrl: found ? found.url : prev.ogImageUrl,
    }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLocalError(null);

    if (!values.title.trim()) {
      setLocalError('Meta title is required.');
      return;
    }

    if (values.canonicalUrl.trim()) {
      const c = values.canonicalUrl.trim();
      const valid =
        c.startsWith('https://') ||
        c.startsWith('http://') ||
        (!isGlobal && c.startsWith('/'));
      if (!valid) {
        setLocalError(
          isGlobal
            ? 'Website canonical base URL must start with http:// or https://'
            : 'Canonical URL must start with http://, https://, or /',
        );
        return;
      }
    }

    await onSave(values);
    setDirty(false);
  }

  const normalizedBase = (baseUrl || 'https://skdempire.com').replace(/\/+$/, '');
  const displayUrl = values.canonicalUrl.trim()
    ? values.canonicalUrl.trim().startsWith('/')
      ? `${normalizedBase}${values.canonicalUrl.trim()}`
      : values.canonicalUrl.trim()
    : `${normalizedBase}${previewPath === '/' ? '' : previewPath}`;

  let displayDomain = 'skdempire.com';
  try {
    displayDomain = new URL(displayUrl).hostname;
  } catch {
    displayDomain = 'skdempire.com';
  }

  const previewTitle = values.title.trim() || 'Untitled Page';
  const previewDesc =
    values.description.trim() ||
    'Add a concise meta description to summarize this page for search engines.';
  const socialTitle = values.ogTitle.trim() || previewTitle;
  const socialDesc = values.ogDescription.trim() || previewDesc;
  const selectedMedia = mediaOptions.find((m) => m.id === values.ogImageMediaId);
  const socialImage = selectedMedia?.url || values.ogImageUrl.trim();

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 rounded-2xl border border-[#E5DED2] bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5DED2] pb-4">
        <div>
          <h2 className="text-lg font-semibold text-[#0D1F38]">{heading}</h2>
          <p className="mt-0.5 text-xs text-[#777168]">{subheading}</p>
        </div>
        {dirty && (
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5C996] bg-[#FDF7EC] px-3 py-1 text-xs font-medium text-[#8A6E42]">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Unsaved changes</span>
          </span>
        )}
      </div>

      {localError && (
        <div
          role="alert"
          className="rounded-xl border border-[#F0C8CE] bg-[#FDF2F4] px-4 py-3 text-xs font-medium text-[#8B2635]"
        >
          {localError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form Fields */}
        <div className="space-y-4 lg:col-span-7">
          {isGlobal && (
            <div>
              <label
                htmlFor="seo-site-name"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Website Name
              </label>
              <input
                id="seo-site-name"
                type="text"
                disabled={!canEdit}
                value={values.siteName ?? ''}
                onChange={(e) => updateField('siteName', e.target.value)}
                placeholder="SKD Empire"
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
              />
            </div>
          )}

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="seo-title"
                className="text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                {isGlobal ? 'Default SEO Title' : 'Meta Title'}
              </label>
              <span
                className={`text-[11px] font-medium ${guidanceTone(
                  values.title.length,
                  50,
                  60,
                )}`}
              >
                {values.title.length} chars (recommended 50–60)
              </span>
            </div>
            <input
              id="seo-title"
              type="text"
              disabled={!canEdit}
              value={values.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="SKD Empire | Luxury Real Estate & Architectural Developments"
              className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
            />
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label
                htmlFor="seo-description"
                className="text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                {isGlobal ? 'Default Meta Description' : 'Meta Description'}
              </label>
              <span
                className={`text-[11px] font-medium ${guidanceTone(
                  values.description.length,
                  120,
                  160,
                )}`}
              >
                {values.description.length} chars (recommended 120–160)
              </span>
            </div>
            <textarea
              id="seo-description"
              rows={3}
              disabled={!canEdit}
              value={values.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="Concise summary shown in search results..."
              className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
            />
          </div>

          <div>
            <label
              htmlFor="seo-canonical"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
            >
              {isGlobal ? 'Website Canonical Base URL' : 'Canonical URL'}
            </label>
            <input
              id="seo-canonical"
              type="text"
              disabled={!canEdit}
              value={values.canonicalUrl}
              onChange={(e) => updateField('canonicalUrl', e.target.value)}
              placeholder={
                isGlobal ? 'https://skdempire.com' : `${normalizedBase}${previewPath}`
              }
              className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#E5DED2] bg-[#FAF8F3]/60 p-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0D1F38]">
                Open Graph &amp; Social Sharing
              </p>
            </div>
            <div>
              <label
                htmlFor="seo-og-title"
                className="mb-1 block text-xs font-medium text-[#555049]"
              >
                Open Graph Title
              </label>
              <input
                id="seo-og-title"
                type="text"
                disabled={!canEdit}
                value={values.ogTitle}
                onChange={(e) => updateField('ogTitle', e.target.value)}
                placeholder="Defaults to Meta Title"
                className="w-full rounded-lg border border-[#E5DED2] bg-white px-3 py-2 text-sm text-[#0D1F38]"
              />
            </div>
            <div>
              <label
                htmlFor="seo-og-media"
                className="mb-1 block text-xs font-medium text-[#555049]"
              >
                Select OG Image from Media Library
              </label>
              <div className="flex gap-2">
                <select
                  id="seo-og-media"
                  disabled={!canEdit}
                  value={values.ogImageMediaId ?? ''}
                  onChange={(e) => handleSelectMedia(e.target.value)}
                  className="w-full rounded-lg border border-[#E5DED2] bg-white px-3 py-2 text-sm text-[#0D1F38]"
                >
                  <option value="">Custom URL / Default Image</option>
                  {mediaOptions.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.fileName}
                    </option>
                  ))}
                </select>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => setPickerOpen(true)}
                    className="shrink-0 rounded-lg border border-[#E5DED2] bg-white px-3 py-2 text-xs font-medium text-[#0D1F38] hover:border-[#B79A6B]"
                  >
                    Browse
                  </button>
                )}
              </div>
              <MediaPicker
                isOpen={pickerOpen}
                title="Select Open Graph Image"
                mediaType="IMAGE"
                selectedIds={values.ogImageMediaId ? [values.ogImageMediaId] : []}
                onSelect={(assets) => {
                  const chosen = assets[0];
                  if (!chosen) return;
                  setDirty(true);
                  setValues((prev) => ({
                    ...prev,
                    ogImageMediaId: chosen.id,
                    ogImageUrl: chosen.previewUrl,
                  }));
                }}
                onClose={() => setPickerOpen(false)}
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="seo-og-desc"
                className="mb-1 block text-xs font-medium text-[#555049]"
              >
                Open Graph Description
              </label>
              <textarea
                id="seo-og-desc"
                rows={2}
                disabled={!canEdit}
                value={values.ogDescription}
                onChange={(e) => updateField('ogDescription', e.target.value)}
                placeholder="Defaults to Meta Description"
                className="w-full rounded-lg border border-[#E5DED2] bg-white px-3 py-2 text-sm text-[#0D1F38]"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="seo-og-url"
                className="mb-1 block text-xs font-medium text-[#555049]"
              >
                Open Graph Image URL
              </label>
              <input
                id="seo-og-url"
                type="text"
                disabled={!canEdit}
                value={values.ogImageUrl}
                onChange={(e) => {
                  setDirty(true);
                  setValues((prev) => ({
                    ...prev,
                    ogImageMediaId: null,
                    ogImageUrl: e.target.value,
                  }));
                }}
                placeholder="/images/hero-landmark.jpg or https://..."
                className="w-full rounded-lg border border-[#E5DED2] bg-white px-3 py-2 text-sm text-[#0D1F38]"
              />
            </div>
            <div>
              <label
                htmlFor="seo-twitter-title"
                className="mb-1 block text-xs font-medium text-[#555049]"
              >
                Twitter / X Title
              </label>
              <input
                id="seo-twitter-title"
                type="text"
                disabled={!canEdit}
                value={values.twitterTitle}
                onChange={(e) => updateField('twitterTitle', e.target.value)}
                placeholder="Defaults to OG / Meta Title"
                className="w-full rounded-lg border border-[#E5DED2] bg-white px-3 py-2 text-sm text-[#0D1F38]"
              />
            </div>
            <div>
              <label
                htmlFor="seo-twitter-card"
                className="mb-1 block text-xs font-medium text-[#555049]"
              >
                Twitter / X Card Type
              </label>
              <select
                id="seo-twitter-card"
                disabled={!canEdit}
                value={values.twitterCard}
                onChange={(e) =>
                  updateField(
                    'twitterCard',
                    e.target.value as 'summary' | 'summary_large_image',
                  )
                }
                className="w-full rounded-lg border border-[#E5DED2] bg-white px-3 py-2 text-sm text-[#0D1F38]"
              >
                <option value="summary_large_image">Summary Large Image</option>
                <option value="summary">Summary</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="seo-twitter-desc"
                className="mb-1 block text-xs font-medium text-[#555049]"
              >
                Twitter / X Description
              </label>
              <input
                id="seo-twitter-desc"
                type="text"
                disabled={!canEdit}
                value={values.twitterDescription}
                onChange={(e) => updateField('twitterDescription', e.target.value)}
                placeholder="Defaults to OG / Meta Description"
                className="w-full rounded-lg border border-[#E5DED2] bg-white px-3 py-2 text-sm text-[#0D1F38]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-6 rounded-xl border border-[#E5DED2] p-4">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0D1F38]">
              <input
                type="checkbox"
                disabled={!canEdit}
                checked={values.noIndex}
                onChange={(e) => updateField('noIndex', e.target.checked)}
                className="h-4 w-4 rounded border-[#CFC6B8]"
              />
              <span>Robots: noindex (exclude from search &amp; sitemap)</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0D1F38]">
              <input
                type="checkbox"
                disabled={!canEdit}
                checked={values.noFollow}
                onChange={(e) => updateField('noFollow', e.target.checked)}
                className="h-4 w-4 rounded border-[#CFC6B8]"
              />
              <span>Robots: nofollow</span>
            </label>
          </div>
        </div>

        {/* Live Previews */}
        <div className="space-y-5 lg:col-span-5">
          {/* Google Search Preview */}
          <div className="rounded-xl border border-[#E5DED2] bg-[#FAF8F3] p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0D1F38]">
              <Globe className="h-4 w-4 text-[#B79A6B]" />
              <span>Google Search Preview</span>
            </div>
            <div className="rounded-xl border border-[#E5DED2] bg-white p-4">
              <p className="truncate text-xs text-[#4D5156]">{displayUrl}</p>
              <p className="mt-1 line-clamp-1 text-base font-medium text-[#1A0DAB]">
                {previewTitle}
              </p>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#4D5156]">
                {previewDesc}
              </p>
            </div>
            <p className="mt-2.5 text-[11px] leading-relaxed text-[#777168]">
              Illustrative preview only. Google may rewrite titles and descriptions
              based on the search query and page content.
            </p>
          </div>

          {/* Social Sharing Preview */}
          <div className="rounded-xl border border-[#E5DED2] bg-[#FAF8F3] p-4">
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0D1F38]">
              <Share2 className="h-4 w-4 text-[#B79A6B]" />
              <span>Social Sharing Preview</span>
            </div>
            <div className="overflow-hidden rounded-xl border border-[#E5DED2] bg-white">
              <div className="flex aspect-[1.91/1] w-full items-center justify-center bg-[#F1ECE3]">
                {socialImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={socialImage}
                    alt={socialTitle}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1 text-xs text-[#777168]">
                    <ImageIcon className="h-6 w-6" />
                    <span>No OG image selected</span>
                  </div>
                )}
              </div>
              <div className="p-3.5">
                <p className="text-[11px] uppercase tracking-wider text-[#777168]">
                  {displayDomain}
                </p>
                <p className="mt-1 line-clamp-1 text-sm font-semibold text-[#0D1F38]">
                  {socialTitle}
                </p>
                <p className="mt-0.5 line-clamp-2 text-xs text-[#555049]">
                  {socialDesc}
                </p>
              </div>
            </div>
          </div>

          <a
            href={previewPath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0D1F38] hover:text-[#8A6E42]"
          >
            <span>Open public route ({previewPath})</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#E5DED2] pt-4">
        {onCancel && (
          <button
            type="button"
            onClick={() => {
              if (dirty && !window.confirm('Discard unsaved SEO changes?')) return;
              onCancel();
            }}
            className="rounded-xl border border-[#E5DED2] px-4 py-2 text-xs font-semibold text-[#555049] hover:bg-[#FAF8F3]"
          >
            Cancel
          </button>
        )}
        {canEdit && (
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0D1F38] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#163156] disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save SEO Changes'}</span>
          </button>
        )}
      </div>
    </form>
  );
}
