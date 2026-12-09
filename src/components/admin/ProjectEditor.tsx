'use client';

import {
  AlertCircle,
  Archive,
  ArrowLeft,
  CheckCircle2,
  Eye,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type {
  MediaOption,
  ProjectCategory,
  ProjectDetail,
  ProjectDocumentItem,
  ProjectGalleryItemData,
  ProjectHighlightItem,
  ProjectLifecycleStatus,
  ProjectSectorHighlightItem,
  ProjectSectorInfoCardItem,
  ProjectVideoItem,
} from '@/lib/admin/types';
import { useAdmin } from './AdminContext';
import { ProjectMediaManager } from './ProjectMediaManager';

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

type EditorTab = 'details' | 'highlights' | 'sector' | 'gallery';

function formatEnumLabel(value: string): string {
  return value
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function ProjectEditor({ projectId }: { projectId: string }) {
  const { admin, activeSite } = useAdmin();

  const canEdit =
    admin.role === 'SUPER_ADMIN' ||
    activeSite?.role === 'ADMIN' ||
    activeSite?.role === 'EDITOR';
  const canPublish =
    admin.role === 'SUPER_ADMIN' || activeSite?.role === 'ADMIN';
  const isEmpireActive = activeSite?.key === 'skd-empire';

  const [tab, setTab] = useState<EditorTab>('details');
  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [mediaOptions, setMediaOptions] = useState<MediaOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Details state
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('PLOTTED_DEVELOPMENT');
  const [lifecycleStatus, setLifecycleStatus] =
    useState<ProjectLifecycleStatus>('UPCOMING');
  const [statusLabel, setStatusLabel] = useState('');
  const [completionYear, setCompletionYear] = useState('');
  const [shortSummary, setShortSummary] = useState('');
  const [description, setDescription] = useState('');
  const [overview, setOverview] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isFlagship, setIsFlagship] = useState(false);
  const [sortOrder, setSortOrder] = useState(0);

  // Highlights state
  const [highlights, setHighlights] = useState<ProjectHighlightItem[]>([]);

  // Sector details state
  const [eyebrow, setEyebrow] = useState('');
  const [heading, setHeading] = useState('');
  const [sectorDescription, setSectorDescription] = useState('');
  const [verificationNote, setVerificationNote] = useState('');
  const [infoCards, setInfoCards] = useState<ProjectSectorInfoCardItem[]>([]);
  const [keyHighlights, setKeyHighlights] = useState<ProjectSectorHighlightItem[]>([]);

  // Gallery, Videos & Documents state
  const [coverMediaId, setCoverMediaId] = useState<string>('');
  const [galleryItems, setGalleryItems] = useState<ProjectGalleryItemData[]>([]);
  const [videos, setVideos] = useState<ProjectVideoItem[]>([]);
  const [documents, setDocuments] = useState<ProjectDocumentItem[]>([]);

  // Preview state
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewData, setPreviewData] = useState<{
    previewMode: string;
    project: ProjectDetail;
  } | null>(null);

  const hydrateFromProject = useCallback((p: ProjectDetail) => {
    setProject(p);
    setName(p.name);
    setSlug(p.slug);
    setLocation(p.location ?? '');
    setCategory(p.category);
    setLifecycleStatus(p.lifecycleStatus);
    setStatusLabel(p.statusLabel ?? '');
    setCompletionYear(p.completionYear ?? '');
    setShortSummary(p.shortSummary ?? '');
    setDescription(p.description ?? '');
    setOverview(p.overview ?? '');
    setIsFeatured(p.isFeatured);
    setIsFlagship(p.isFlagship);
    setSortOrder(p.sortOrder);
    setHighlights(
      p.highlights.map((h, idx) => ({
        id: h.id,
        text: h.text,
        sortOrder: h.sortOrder ?? idx,
      })),
    );
    setEyebrow(p.sectorDetail?.eyebrow ?? '');
    setHeading(p.sectorDetail?.heading ?? '');
    setSectorDescription(p.sectorDetail?.description ?? '');
    setVerificationNote(p.sectorDetail?.verificationNote ?? '');
    setInfoCards(
      (p.sectorDetail?.infoCards ?? []).map((c, idx) => ({
        id: c.id,
        label: c.label,
        value: c.value,
        detail: c.detail ?? '',
        sortOrder: c.sortOrder ?? idx,
      })),
    );
    setKeyHighlights(
      (p.sectorDetail?.keyHighlights ?? []).map((k, idx) => ({
        id: k.id,
        text: k.text,
        sortOrder: k.sortOrder ?? idx,
      })),
    );
    setCoverMediaId(p.coverMediaId ?? '');
    setGalleryItems(
      p.galleryItems.map((g, idx) => ({
        id: g.id,
        mediaId: g.mediaId,
        altText: g.altText ?? '',
        caption: g.caption ?? '',
        sortOrder: g.sortOrder ?? idx,
        media: g.media,
      })),
    );
    setVideos(
      (p.videos ?? []).map((v, idx) => ({
        ...v,
        sortOrder: v.sortOrder ?? idx,
      })),
    );
    setDocuments(
      (p.documents ?? []).map((d, idx) => ({
        ...d,
        sortOrder: d.sortOrder ?? idx,
      })),
    );
  }, []);

  useEffect(() => {
    if (!isEmpireActive) return;

    let cancelled = false;
    Promise.all([
      fetch(`/api/admin/projects/${encodeURIComponent(projectId)}`),
      fetch('/api/admin/projects/media-options'),
    ])
      .then(async ([projRes, mediaRes]) => {
        if (!projRes.ok) {
          const errBody = (await projRes.json().catch(() => ({}))) as {
            message?: string;
          };
          throw new Error(errBody.message || 'Failed to load project.');
        }
        const projData = (await projRes.json()) as ProjectDetail;
        const mediaData = mediaRes.ok
          ? ((await mediaRes.json()) as { items: MediaOption[] })
          : { items: [] };
        return { projData, mediaData };
      })
      .then(({ projData, mediaData }) => {
        if (cancelled) return;
        setError(null);
        hydrateFromProject(projData);
        setMediaOptions(mediaData.items ?? []);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unable to load project.');
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isEmpireActive, projectId, hydrateFromProject]);

  async function saveDetails(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canEdit) return;
    setError(null);
    setNotice(null);

    if (name.trim().length < 2) {
      setError('Project name must be at least 2 characters.');
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.trim())) {
      setError('Slug must be lowercase alphanumeric with hyphens.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/projects/${encodeURIComponent(projectId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          slug: slug.trim(),
          location: location.trim() || null,
          category,
          lifecycleStatus,
          statusLabel: statusLabel.trim() || null,
          completionYear: completionYear.trim() || null,
          shortSummary: shortSummary.trim() || null,
          description: description.trim() || null,
          overview: overview.trim() || null,
          isFeatured,
          isFlagship,
          sortOrder: Number(sortOrder) || 0,
        }),
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(errBody.message || 'Failed to save draft.');
      }

      const updated = (await res.json()) as ProjectDetail;
      hydrateFromProject({
        ...updated,
        hasPublishedSnapshot: project?.hasPublishedSnapshot ?? false,
        publishedRevision: project?.publishedRevision ?? null,
      });
      setNotice('Draft saved. Published content remains unchanged until published.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save draft.');
    } finally {
      setSaving(false);
    }
  }

  async function saveHighlights() {
    if (!canEdit) return;
    setError(null);
    setNotice(null);

    const cleaned = highlights
      .map((h, idx) => ({ text: h.text.trim(), sortOrder: idx }))
      .filter((h) => h.text.length > 0);

    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/projects/${encodeURIComponent(projectId)}/highlights`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ highlights: cleaned }),
        },
      );
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(errBody.message || 'Failed to save highlights.');
      }
      const updated = (await res.json()) as ProjectDetail;
      hydrateFromProject({
        ...updated,
        hasPublishedSnapshot: project?.hasPublishedSnapshot ?? false,
        publishedRevision: project?.publishedRevision ?? null,
      });
      setNotice('Highlights saved to draft.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save highlights.');
    } finally {
      setSaving(false);
    }
  }

  async function saveSectorDetails() {
    if (!canEdit) return;
    setError(null);
    setNotice(null);

    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/projects/${encodeURIComponent(projectId)}/sector-details`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            eyebrow: eyebrow.trim() || undefined,
            heading: heading.trim() || undefined,
            description: sectorDescription.trim() || undefined,
            verificationNote: verificationNote.trim() || undefined,
            infoCards: infoCards
              .filter((c) => c.label.trim() && c.value.trim())
              .map((c, idx) => ({
                label: c.label.trim(),
                value: c.value.trim(),
                detail: c.detail?.trim() || undefined,
                sortOrder: idx,
              })),
            keyHighlights: keyHighlights
              .filter((k) => k.text.trim())
              .map((k, idx) => ({
                text: k.text.trim(),
                sortOrder: idx,
              })),
          }),
        },
      );
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(errBody.message || 'Failed to save sector details.');
      }
      const updated = (await res.json()) as ProjectDetail;
      hydrateFromProject({
        ...updated,
        hasPublishedSnapshot: project?.hasPublishedSnapshot ?? false,
        publishedRevision: project?.publishedRevision ?? null,
      });
      setNotice('YEIDA sector details saved to draft.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save sector details.');
    } finally {
      setSaving(false);
    }
  }

  async function saveGallery() {
    if (!canEdit) return;
    setError(null);
    setNotice(null);

    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/projects/${encodeURIComponent(projectId)}/gallery`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            coverMediaId: coverMediaId || null,
            galleryItems: galleryItems
              .filter((g) => g.mediaId)
              .map((g, idx) => ({
                mediaId: g.mediaId,
                altText: g.altText?.trim() || undefined,
                caption: g.caption?.trim() || undefined,
                sortOrder: idx,
              })),
          }),
        },
      );
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(errBody.message || 'Failed to save gallery associations.');
      }
      const updated = (await res.json()) as ProjectDetail;
      hydrateFromProject({
        ...updated,
        hasPublishedSnapshot: project?.hasPublishedSnapshot ?? false,
        publishedRevision: project?.publishedRevision ?? null,
      });
      setNotice('Gallery associations saved to draft.');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save gallery associations.',
      );
    } finally {
      setSaving(false);
    }
  }

  async function saveVideos() {
    if (!canEdit) return;
    setError(null);
    setNotice(null);

    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/projects/${encodeURIComponent(projectId)}/videos`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            videos: videos.map((v, idx) => ({
              mediaId: v.mediaId || null,
              sourceType: v.sourceType,
              title: v.title?.trim() || null,
              videoUrl: v.videoUrl.trim(),
              autoplay: v.autoplay,
              muted: v.muted,
              loop: v.loop,
              startSeconds: v.startSeconds,
              durationSeconds: v.durationSeconds,
              showControls: v.showControls,
              sortOrder: idx,
            })),
          }),
        },
      );
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(errBody.message || 'Failed to save project videos.');
      }
      const updated = (await res.json()) as ProjectDetail;
      hydrateFromProject({
        ...updated,
        hasPublishedSnapshot: project?.hasPublishedSnapshot ?? false,
        publishedRevision: project?.publishedRevision ?? null,
      });
      setNotice('Project videos saved to draft.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save project videos.');
    } finally {
      setSaving(false);
    }
  }

  async function saveDocuments() {
    if (!canEdit) return;
    setError(null);
    setNotice(null);

    setSaving(true);
    try {
      const res = await fetch(
        `/api/admin/projects/${encodeURIComponent(projectId)}/documents`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            documents: documents.map((d, idx) => ({
              mediaId: d.mediaId || null,
              title: d.title.trim(),
              downloadLabel: d.downloadLabel.trim(),
              documentUrl: d.documentUrl.trim(),
              isVisible: d.isVisible,
              sortOrder: idx,
            })),
          }),
        },
      );
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(errBody.message || 'Failed to save project documents.');
      }
      const updated = (await res.json()) as ProjectDetail;
      hydrateFromProject({
        ...updated,
        hasPublishedSnapshot: project?.hasPublishedSnapshot ?? false,
        publishedRevision: project?.publishedRevision ?? null,
      });
      setNotice('Project documents saved to draft.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save project documents.');
    } finally {
      setSaving(false);
    }
  }

  async function openPreview() {
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/projects/${encodeURIComponent(projectId)}/preview`,
      );
      if (!res.ok) {
        throw new Error('Failed to load draft preview.');
      }
      const data = (await res.json()) as {
        previewMode: string;
        project: ProjectDetail;
      };
      setPreviewData(data);
      setPreviewOpen(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to preview draft.');
    }
  }

  async function handleStateAction(action: 'publish' | 'archive') {
    if (!canPublish) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/projects/${encodeURIComponent(projectId)}/${action}`,
        { method: 'POST' },
      );
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(errBody.message || `Failed to ${action} project.`);
      }
      const updated = (await res.json()) as ProjectDetail;
      hydrateFromProject({
        ...updated,
        hasPublishedSnapshot: action === 'publish',
        publishedRevision:
          action === 'publish'
            ? { id: updated.id, version: 1, createdAt: new Date().toISOString() }
            : null,
      });
      setNotice(
        action === 'publish'
          ? 'Project published successfully.'
          : 'Project archived. Historical enquiries and audit logs are preserved.',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : `Unable to ${action} project.`);
    } finally {
      setSaving(false);
    }
  }

  if (!isEmpireActive) {
    return (
      <div className="rounded-2xl border border-[#E5DED2] bg-white p-8 text-center shadow-xs">
        <p className="text-base font-semibold text-[#0D1F38]">
          SKD Empire Scope Required
        </p>
        <p className="mt-1 text-sm text-[#777168]">
          Switch to SKD Empire in the top site selector to edit this project.
        </p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-white" />
        <div className="h-96 animate-pulse rounded-2xl border border-[#E5DED2] bg-white" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="rounded-2xl border border-[#E5DED2] bg-white p-8 text-center shadow-xs">
        <p className="text-base font-semibold text-[#0D1F38]">Project not found</p>
        <p className="mt-1 text-sm text-[#777168]">{error || 'Unable to load project.'}</p>
        <Link
          href="/admin/projects"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0D1F38] px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Projects</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/projects"
            className="rounded-xl border border-[#E5DED2] bg-white p-2 text-[#0D1F38] transition hover:border-[#B79A6B]"
            aria-label="Back to projects"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-semibold tracking-tight text-[#0D1F38]">
                {project.name}
              </h1>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  project.publishStatus === 'PUBLISHED'
                    ? 'bg-[#1F6B4E]/15 text-[#1F6B4E]'
                    : project.publishStatus === 'ARCHIVED'
                      ? 'bg-[#777168]/15 text-[#555049]'
                      : 'bg-[#B79A6B]/20 text-[#8A6E42]'
                }`}
              >
                {project.publishStatus}
              </span>
            </div>
            <p className="text-xs text-[#777168]">
              /{project.slug} · {formatEnumLabel(project.lifecycleStatus)}
              {project.hasPublishedSnapshot && project.publishStatus !== 'PUBLISHED'
                ? ' · Live published snapshot preserved'
                : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => void openPreview()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DED2] bg-white px-3.5 py-2 text-sm font-medium text-[#0D1F38] transition hover:border-[#B79A6B]"
          >
            <Eye className="h-4 w-4" />
            <span>Preview Draft</span>
          </button>

          {canPublish && project.publishStatus !== 'PUBLISHED' && (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleStateAction('publish')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F6B4E] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#18563E] disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Publish</span>
            </button>
          )}

          {canPublish && project.publishStatus !== 'ARCHIVED' && (
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleStateAction('archive')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#8B2635]/30 bg-white px-3.5 py-2 text-sm font-semibold text-[#8B2635] transition hover:bg-[#8B2635]/5 disabled:opacity-60"
            >
              <Archive className="h-4 w-4" />
              <span>Archive</span>
            </button>
          )}
        </div>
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

      {notice && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-2xl border border-[#1F6B4E]/20 bg-[#1F6B4E]/5 p-4 text-sm text-[#1F6B4E]"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E5DED2] pb-3">
        {(
          [
            { id: 'details', label: 'Project Details' },
            { id: 'highlights', label: `Highlights (${highlights.length})` },
            { id: 'sector', label: 'YEIDA Sector Details' },
            {
              id: 'gallery',
              label: `Project Media (${galleryItems.length + videos.length + documents.length})`,
            },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
              tab === t.id
                ? 'bg-[#0D1F38] text-[#FAF8F3]'
                : 'bg-white text-[#555049] hover:bg-[#F1ECE3]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Details Tab */}
      {tab === 'details' && (
        <form
          onSubmit={saveDetails}
          className="space-y-5 rounded-2xl border border-[#E5DED2] bg-white p-6 shadow-xs"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="proj-name"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Project Name
              </label>
              <input
                id="proj-name"
                type="text"
                required
                disabled={!canEdit}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38] focus:border-[#B79A6B] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="proj-slug"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Slug
              </label>
              <input
                id="proj-slug"
                type="text"
                required
                disabled={!canEdit}
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38] focus:border-[#B79A6B] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="proj-location"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Location
              </label>
              <input
                id="proj-location"
                type="text"
                disabled={!canEdit}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38] focus:border-[#B79A6B] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="proj-category"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Category
              </label>
              <select
                id="proj-category"
                disabled={!canEdit}
                value={category}
                onChange={(e) => setCategory(e.target.value as ProjectCategory)}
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
                htmlFor="proj-lifecycle"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Lifecycle Status
              </label>
              <select
                id="proj-lifecycle"
                disabled={!canEdit}
                value={lifecycleStatus}
                onChange={(e) =>
                  setLifecycleStatus(e.target.value as ProjectLifecycleStatus)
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

            <div>
              <label
                htmlFor="proj-status-label"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Display Status Label
              </label>
              <input
                id="proj-status-label"
                type="text"
                disabled={!canEdit}
                value={statusLabel}
                onChange={(e) => setStatusLabel(e.target.value)}
                placeholder="e.g. Open for Enquiry"
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38] focus:border-[#B79A6B] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="proj-completion"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Completion Year
              </label>
              <input
                id="proj-completion"
                type="text"
                disabled={!canEdit}
                value={completionYear}
                onChange={(e) => setCompletionYear(e.target.value)}
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38] focus:border-[#B79A6B] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="proj-sort"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Display Order
              </label>
              <input
                id="proj-sort"
                type="number"
                min={0}
                disabled={!canEdit}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38] focus:border-[#B79A6B] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="proj-summary"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
            >
              Short Summary
            </label>
            <textarea
              id="proj-summary"
              rows={2}
              disabled={!canEdit}
              value={shortSummary}
              onChange={(e) => setShortSummary(e.target.value)}
              className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38] focus:border-[#B79A6B] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="proj-description"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
            >
              Description
            </label>
            <textarea
              id="proj-description"
              rows={4}
              disabled={!canEdit}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38] focus:border-[#B79A6B] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="proj-overview"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
            >
              Overview
            </label>
            <textarea
              id="proj-overview"
              rows={4}
              disabled={!canEdit}
              value={overview}
              onChange={(e) => setOverview(e.target.value)}
              className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38] focus:border-[#B79A6B] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-6 pt-1">
            <label className="inline-flex items-center gap-2 text-sm text-[#0D1F38]">
              <input
                type="checkbox"
                disabled={!canEdit}
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 rounded border-[#E5DED2]"
              />
              <span>Featured Project</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-[#0D1F38]">
              <input
                type="checkbox"
                disabled={!canEdit}
                checked={isFlagship}
                onChange={(e) => setIsFlagship(e.target.checked)}
                className="h-4 w-4 rounded border-[#E5DED2]"
              />
              <span>Flagship Project</span>
            </label>
          </div>

          {canEdit && (
            <div className="flex justify-end border-t border-[#E5DED2] pt-4">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D1F38] px-5 py-2.5 text-sm font-semibold text-[#FAF8F3] transition hover:bg-[#163156] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Draft'}</span>
              </button>
            </div>
          )}
        </form>
      )}

      {/* Highlights Tab */}
      {tab === 'highlights' && (
        <div className="space-y-4 rounded-2xl border border-[#E5DED2] bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[#0D1F38]">
              Project Highlights
            </h2>
            {canEdit && (
              <button
                type="button"
                onClick={() =>
                  setHighlights((prev) => [
                    ...prev,
                    { text: '', sortOrder: prev.length },
                  ])
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DED2] px-3 py-1.5 text-xs font-semibold text-[#0D1F38] hover:border-[#B79A6B]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Highlight</span>
              </button>
            )}
          </div>

          {highlights.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#777168]">
              No highlights added yet.
            </p>
          ) : (
            <div className="space-y-3">
              {highlights.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <span className="w-6 text-xs font-semibold text-[#777168]">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={item.text}
                    onChange={(e) => {
                      const val = e.target.value;
                      setHighlights((prev) =>
                        prev.map((h, i) => (i === idx ? { ...h, text: val } : h)),
                      );
                    }}
                    placeholder="Enter project highlight"
                    className="flex-1 rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2 text-sm text-[#0D1F38] focus:border-[#B79A6B] focus:bg-white focus:outline-none"
                  />
                  {canEdit && (
                    <button
                      type="button"
                      aria-label={`Remove highlight ${idx + 1}`}
                      onClick={() =>
                        setHighlights((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="rounded-lg p-2 text-[#8B2635] hover:bg-[#8B2635]/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {canEdit && (
            <div className="flex justify-end border-t border-[#E5DED2] pt-4">
              <button
                type="button"
                disabled={saving}
                onClick={() => void saveHighlights()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D1F38] px-5 py-2.5 text-sm font-semibold text-[#FAF8F3] hover:bg-[#163156] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Highlights Draft'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Sector Details Tab */}
      {tab === 'sector' && (
        <div className="space-y-6 rounded-2xl border border-[#E5DED2] bg-white p-6 shadow-xs">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="sector-eyebrow"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Eyebrow
              </label>
              <input
                id="sector-eyebrow"
                type="text"
                disabled={!canEdit}
                value={eyebrow}
                onChange={(e) => setEyebrow(e.target.value)}
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2 text-sm text-[#0D1F38]"
              />
            </div>

            <div>
              <label
                htmlFor="sector-heading"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Heading
              </label>
              <input
                id="sector-heading"
                type="text"
                disabled={!canEdit}
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2 text-sm text-[#0D1F38]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="sector-desc"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
            >
              Sector Description
            </label>
            <textarea
              id="sector-desc"
              rows={3}
              disabled={!canEdit}
              value={sectorDescription}
              onChange={(e) => setSectorDescription(e.target.value)}
              className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2 text-sm text-[#0D1F38]"
            />
          </div>

          <div>
            <label
              htmlFor="sector-verify"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
            >
              Verification Note
            </label>
            <textarea
              id="sector-verify"
              rows={2}
              disabled={!canEdit}
              value={verificationNote}
              onChange={(e) => setVerificationNote(e.target.value)}
              className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2 text-sm text-[#0D1F38]"
            />
          </div>

          {/* Info Cards */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0D1F38]">
                Sector Info Cards
              </h3>
              {canEdit && (
                <button
                  type="button"
                  onClick={() =>
                    setInfoCards((prev) => [
                      ...prev,
                      { label: '', value: '', detail: '', sortOrder: prev.length },
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E5DED2] px-2.5 py-1 text-xs font-semibold text-[#0D1F38]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Card</span>
                </button>
              )}
            </div>

            {infoCards.map((card, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 gap-2.5 rounded-xl border border-[#E5DED2] bg-[#FAF8F3] p-3 sm:grid-cols-3"
              >
                <input
                  type="text"
                  disabled={!canEdit}
                  placeholder="Label"
                  value={card.label}
                  onChange={(e) =>
                    setInfoCards((prev) =>
                      prev.map((c, i) => (i === idx ? { ...c, label: e.target.value } : c)),
                    )
                  }
                  className="rounded-lg border border-[#E5DED2] bg-white px-3 py-1.5 text-sm"
                />
                <input
                  type="text"
                  disabled={!canEdit}
                  placeholder="Value"
                  value={card.value}
                  onChange={(e) =>
                    setInfoCards((prev) =>
                      prev.map((c, i) => (i === idx ? { ...c, value: e.target.value } : c)),
                    )
                  }
                  className="rounded-lg border border-[#E5DED2] bg-white px-3 py-1.5 text-sm"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    disabled={!canEdit}
                    placeholder="Detail (optional)"
                    value={card.detail ?? ''}
                    onChange={(e) =>
                      setInfoCards((prev) =>
                        prev.map((c, i) =>
                          i === idx ? { ...c, detail: e.target.value } : c,
                        ),
                      )
                    }
                    className="flex-1 rounded-lg border border-[#E5DED2] bg-white px-3 py-1.5 text-sm"
                  />
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() =>
                        setInfoCards((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="rounded-lg p-1.5 text-[#8B2635] hover:bg-[#8B2635]/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Sector Key Highlights */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#0D1F38]">
                Sector Key Highlights
              </h3>
              {canEdit && (
                <button
                  type="button"
                  onClick={() =>
                    setKeyHighlights((prev) => [
                      ...prev,
                      { text: '', sortOrder: prev.length },
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-[#E5DED2] px-2.5 py-1 text-xs font-semibold text-[#0D1F38]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Key Highlight</span>
                </button>
              )}
            </div>

            {keyHighlights.map((item, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  disabled={!canEdit}
                  placeholder="Sector key highlight"
                  value={item.text}
                  onChange={(e) =>
                    setKeyHighlights((prev) =>
                      prev.map((k, i) => (i === idx ? { ...k, text: e.target.value } : k)),
                    )
                  }
                  className="flex-1 rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2 text-sm text-[#0D1F38]"
                />
                {canEdit && (
                  <button
                    type="button"
                    onClick={() =>
                      setKeyHighlights((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="rounded-lg p-2 text-[#8B2635] hover:bg-[#8B2635]/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {canEdit && (
            <div className="flex justify-end border-t border-[#E5DED2] pt-4">
              <button
                type="button"
                disabled={saving}
                onClick={() => void saveSectorDetails()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D1F38] px-5 py-2.5 text-sm font-semibold text-[#FAF8F3] hover:bg-[#163156] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Sector Details Draft'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Project Media Tab */}
      {tab === 'gallery' && (
        <ProjectMediaManager
          projectId={projectId}
          canEdit={canEdit}
          mediaOptions={mediaOptions}
          onMediaOptionAdded={(asset) =>
            setMediaOptions((prev) =>
              prev.some((m) => m.id === asset.id) ? prev : [asset, ...prev],
            )
          }
          coverMediaId={coverMediaId}
          onCoverMediaIdChange={setCoverMediaId}
          galleryItems={galleryItems}
          onGalleryItemsChange={setGalleryItems}
          videos={videos}
          onVideosChange={setVideos}
          documents={documents}
          onDocumentsChange={setDocuments}
          onSaveGallery={saveGallery}
          onSaveVideos={saveVideos}
          onSaveDocuments={saveDocuments}
          saving={saving}
          onError={(msg) => {
            setNotice(null);
            setError(msg);
          }}
          onNotice={(msg) => {
            setError(null);
            setNotice(msg);
          }}
        />
      )}

      {/* Draft Preview Modal */}
      {previewOpen && previewData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D1F38]/50 p-4 backdrop-blur-xs">
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#E5DED2] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E5DED2] pb-4">
              <div>
                <span className="rounded-full bg-[#B79A6B]/20 px-2.5 py-0.5 text-xs font-semibold text-[#8A6E42]">
                  {previewData.previewMode} PREVIEW
                </span>
                <h2 className="mt-1.5 text-xl font-semibold text-[#0D1F38]">
                  {previewData.project.name}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setPreviewOpen(false)}
                className="rounded-lg p-1.5 text-[#777168] hover:bg-[#FAF8F3]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm text-[#555049]">
              <p>
                <strong className="text-[#0D1F38]">Slug:</strong> /
                {previewData.project.slug}
              </p>
              <p>
                <strong className="text-[#0D1F38]">Category:</strong>{' '}
                {formatEnumLabel(previewData.project.category)} ·{' '}
                <strong className="text-[#0D1F38]">Lifecycle:</strong>{' '}
                {formatEnumLabel(previewData.project.lifecycleStatus)}
              </p>
              {previewData.project.shortSummary && (
                <p>{previewData.project.shortSummary}</p>
              )}
              {previewData.project.highlights.length > 0 && (
                <div>
                  <h3 className="font-semibold text-[#0D1F38]">Highlights</h3>
                  <ul className="mt-1 list-disc space-y-1 pl-5">
                    {previewData.project.highlights.map((h, idx) => (
                      <li key={idx}>{h.text}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
