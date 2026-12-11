'use client';

import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  History,
  Image as ImageIcon,
  Lock,
  Plus,
  RotateCcw,
  Save,
  Send,
  Trash2,
} from 'lucide-react';
import { MediaPicker } from '@/components/admin/MediaPicker';
import type {
  AdminPageDetail,
  AdminPageRevisionItem,
  AdminPageSectionEntry,
} from '@/lib/admin/types';

interface TeamMemberDraft {
  id: string;
  name: string;
  designation: string;
  experience?: string;
  foundedSince?: string;
  founderQuote?: string;
  photo: string;
  mediaId?: string | null;
  biography: string;
}

interface LegalBlockDraft {
  heading: string;
  body: string;
}

interface PageEditorProps {
  page: AdminPageDetail;
  revisions: AdminPageRevisionItem[];
  canEdit: boolean;
  canPublish: boolean;
  onSaveSection: (
    sectionKey: string,
    payload: {
      title: string | null;
      subtitle: string | null;
      body: string | null;
      ctaLabel: string | null;
      ctaHref: string | null;
      mediaId: string | null;
      content: Record<string, unknown> | null;
    },
  ) => Promise<void>;
  onPublish: (changeSummary: string) => Promise<void>;
  onRestore: (revisionId: string) => Promise<void>;
  onBack: () => void;
}

function SectionEditorCard({
  section,
  canEdit,
  onSave,
}: {
  section: AdminPageSectionEntry;
  canEdit: boolean;
  onSave: (payload: {
    title: string | null;
    subtitle: string | null;
    body: string | null;
    ctaLabel: string | null;
    ctaHref: string | null;
    mediaId: string | null;
    content: Record<string, unknown> | null;
  }) => Promise<void>;
}) {
  const [title, setTitle] = useState(section.data.title ?? '');
  const [subtitle, setSubtitle] = useState(section.data.subtitle ?? '');
  const [body, setBody] = useState(section.data.body ?? '');
  const [ctaLabel, setCtaLabel] = useState(section.data.ctaLabel ?? '');
  const [ctaHref, setCtaHref] = useState(section.data.ctaHref ?? '');
  const [mediaId, setMediaId] = useState<string | null>(section.data.mediaId);
  const [content, setContent] = useState<Record<string, unknown>>(
    section.data.content ?? {},
  );
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pickerMemberIdx, setPickerMemberIdx] = useState<number | null>(null);

  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  const members = Array.isArray(content.members)
    ? (content.members as TeamMemberDraft[])
    : [];
  const blocks = Array.isArray(content.blocks)
    ? (content.blocks as LegalBlockDraft[])
    : [];

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        title: title.trim() || null,
        subtitle: subtitle.trim() || null,
        body: body.trim() || null,
        ctaLabel: ctaLabel.trim() || null,
        ctaHref: ctaHref.trim() || null,
        mediaId,
        content: Object.keys(content).length > 0 ? content : null,
      });
      setDirty(false);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={(e) => void handleSave(e)}
      className="space-y-4 rounded-2xl border border-[#E5DED2] bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5DED2] pb-3">
        <div>
          <h3 className="text-base font-semibold text-[#0D1F38]">{section.label}</h3>
          <p className="font-mono text-[11px] text-[#777168]">
            Section Key: {section.sectionKey} · Type: {section.sectionType}
          </p>
        </div>
        {dirty && (
          <span className="inline-flex items-center gap-1 rounded-full border border-[#E5C996] bg-[#FDF7EC] px-3 py-1 text-xs font-medium text-[#8A6E42]">
            <AlertTriangle className="h-3.5 w-3.5" />
            <span>Unsaved draft edits</span>
          </span>
        )}
      </div>

      {section.lockedNotes.length > 0 && (
        <div className="flex items-start gap-2 rounded-xl border border-[#EFE9DE] bg-[#FAF8F3] px-3.5 py-2.5 text-xs text-[#555049]">
          <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B79A6B]" />
          <span>{section.lockedNotes.join(' ')}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {section.editableFields.includes('subtitle') && (
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]">
              Eyebrow / Subtitle
            </label>
            <input
              type="text"
              disabled={!canEdit}
              value={subtitle}
              onChange={(e) => {
                setDirty(true);
                setSubtitle(e.target.value);
              }}
              className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2 text-sm text-[#0D1F38]"
            />
          </div>
        )}

        {section.editableFields.includes('title') && (
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]">
              {section.sectionKey === 'hero_intro' ? 'Headline Line 1' : 'Heading'}
            </label>
            <input
              type="text"
              disabled={!canEdit}
              value={title}
              onChange={(e) => {
                setDirty(true);
                setTitle(e.target.value);
              }}
              className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2 text-sm text-[#0D1F38]"
            />
          </div>
        )}

        {section.sectionKey === 'hero_intro' && (
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]">
              Headline Line 2 (Gold Accent)
            </label>
            <input
              type="text"
              disabled={!canEdit}
              value={String(content.headlineLine2 ?? '')}
              onChange={(e) => {
                setDirty(true);
                setContent((prev) => ({
                  ...prev,
                  headlineLine2: e.target.value,
                }));
              }}
              className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2 text-sm text-[#0D1F38]"
            />
          </div>
        )}

        {section.editableFields.includes('body') && (
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]">
              Description / Intro Copy
            </label>
            <textarea
              rows={3}
              disabled={!canEdit}
              value={body}
              onChange={(e) => {
                setDirty(true);
                setBody(e.target.value);
              }}
              className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2 text-sm text-[#0D1F38]"
            />
          </div>
        )}

        {section.editableFields.includes('ctaLabel') && (
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]">
              CTA Button Label
            </label>
            <input
              type="text"
              disabled={!canEdit}
              value={ctaLabel}
              onChange={(e) => {
                setDirty(true);
                setCtaLabel(e.target.value);
              }}
              className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2 text-sm text-[#0D1F38]"
            />
          </div>
        )}

        {section.editableFields.includes('ctaHref') && (
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]">
              CTA Destination (#anchor, /path, or https://)
            </label>
            <input
              type="text"
              disabled={!canEdit}
              value={ctaHref}
              onChange={(e) => {
                setDirty(true);
                setCtaHref(e.target.value);
              }}
              className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2 text-sm text-[#0D1F38]"
            />
          </div>
        )}
      </div>

      {/* Leadership Team Members Editor */}
      {section.sectionType === 'TEAM' && (
        <div className="space-y-4 border-t border-[#E5DED2] pt-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0D1F38]">
              Leadership Profiles ({members.length})
            </p>
          </div>
          {members.map((member, idx) => (
            <div
              key={member.id || idx}
              className="grid grid-cols-1 gap-3 rounded-xl border border-[#E5DED2] bg-[#FAF8F3]/60 p-4 sm:grid-cols-2"
            >
              <div>
                <label className="mb-1 block text-xs font-medium text-[#555049]">
                  Name
                </label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={member.name}
                  onChange={(e) => {
                    setDirty(true);
                    const next = [...members];
                    next[idx] = { ...member, name: e.target.value };
                    setContent((prev) => ({ ...prev, members: next }));
                  }}
                  className="w-full rounded-lg border border-[#E5DED2] bg-white px-3 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#555049]">
                  Designation
                </label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={member.designation}
                  onChange={(e) => {
                    setDirty(true);
                    const next = [...members];
                    next[idx] = { ...member, designation: e.target.value };
                    setContent((prev) => ({ ...prev, members: next }));
                  }}
                  className="w-full rounded-lg border border-[#E5DED2] bg-white px-3 py-1.5 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-[#555049]">
                  Biography
                </label>
                <textarea
                  rows={2}
                  disabled={!canEdit}
                  value={member.biography}
                  onChange={(e) => {
                    setDirty(true);
                    const next = [...members];
                    next[idx] = { ...member, biography: e.target.value };
                    setContent((prev) => ({ ...prev, members: next }));
                  }}
                  className="w-full rounded-lg border border-[#E5DED2] bg-white px-3 py-1.5 text-sm"
                />
              </div>
              <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                <span className="text-xs text-[#555049]">
                  Portrait: <code className="text-[11px]">{member.photo}</code>
                </span>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => setPickerMemberIdx(idx)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DED2] bg-white px-3 py-1.5 text-xs font-medium text-[#0D1F38] hover:border-[#B79A6B]"
                  >
                    <ImageIcon className="h-3.5 w-3.5" />
                    <span>Choose Photo from Media Library</span>
                  </button>
                )}
              </div>
            </div>
          ))}

          <MediaPicker
            isOpen={pickerMemberIdx !== null}
            title="Select Leadership Portrait"
            mediaType="IMAGE"
            onSelect={(assets) => {
              const chosen = assets[0];
              if (!chosen || pickerMemberIdx === null) return;
              setDirty(true);
              const next = [...members];
              next[pickerMemberIdx] = {
                ...next[pickerMemberIdx],
                photo: chosen.previewUrl,
                mediaId: chosen.id,
              };
              setContent((prev) => ({ ...prev, members: next }));
              setMediaId(chosen.id);
            }}
            onClose={() => setPickerMemberIdx(null)}
          />
        </div>
      )}

      {/* Legal Content Blocks Editor */}
      {section.sectionType === 'LEGAL_DOCUMENT' && (
        <div className="space-y-3 border-t border-[#E5DED2] pt-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0D1F38]">
              Legal Sections ({blocks.length})
            </p>
            {canEdit && (
              <button
                type="button"
                onClick={() => {
                  setDirty(true);
                  setContent((prev) => ({
                    ...prev,
                    blocks: [...blocks, { heading: 'New Section', body: '' }],
                  }));
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E5DED2] px-2.5 py-1 text-xs font-medium text-[#0D1F38]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Clause</span>
              </button>
            )}
          </div>
          {blocks.map((block, idx) => (
            <div
              key={idx}
              className="space-y-2 rounded-xl border border-[#E5DED2] bg-[#FAF8F3]/60 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  disabled={!canEdit}
                  value={block.heading}
                  onChange={(e) => {
                    setDirty(true);
                    const next = [...blocks];
                    next[idx] = { ...block, heading: e.target.value };
                    setContent((prev) => ({ ...prev, blocks: next }));
                  }}
                  placeholder="Section heading"
                  className="flex-1 rounded-lg border border-[#E5DED2] bg-white px-3 py-1.5 text-sm font-medium"
                />
                {canEdit && (
                  <button
                    type="button"
                    aria-label={`Remove clause ${idx + 1}`}
                    onClick={() => {
                      setDirty(true);
                      const next = blocks.filter((_, i) => i !== idx);
                      setContent((prev) => ({ ...prev, blocks: next }));
                    }}
                    className="rounded-lg border border-[#F0C8CE] p-1.5 text-[#8B2635]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <textarea
                rows={3}
                disabled={!canEdit}
                value={block.body}
                onChange={(e) => {
                  setDirty(true);
                  const next = [...blocks];
                  next[idx] = { ...block, body: e.target.value };
                  setContent((prev) => ({ ...prev, blocks: next }));
                }}
                placeholder="Sanitized legal paragraph..."
                className="w-full rounded-lg border border-[#E5DED2] bg-white px-3 py-1.5 text-sm"
              />
            </div>
          ))}
        </div>
      )}

      {canEdit && (
        <div className="flex justify-end border-t border-[#E5DED2] pt-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0D1F38] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163156] disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" />
            <span>{saving ? 'Saving Draft...' : 'Save Section Draft'}</span>
          </button>
        </div>
      )}
    </form>
  );
}

export function PageEditor({
  page,
  revisions,
  canEdit,
  canPublish,
  onSaveSection,
  onPublish,
  onRestore,
  onBack,
}: PageEditorProps) {
  const [changeSummary, setChangeSummary] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [showRevisions, setShowRevisions] = useState(false);

  async function handlePublish() {
    setPublishing(true);
    try {
      await onPublish(changeSummary);
      setChangeSummary('');
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5DED2] bg-white p-5 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DED2] px-3 py-2 text-xs font-medium text-[#0D1F38] hover:border-[#B79A6B]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Pages</span>
          </button>
          <div>
            <h2 className="text-lg font-semibold text-[#0D1F38]">{page.title}</h2>
            <p className="font-mono text-xs text-[#777168]">
              Route: {page.routePath} · Status: {page.publishStatus}
              {page.hasDraftChanges ? ' · Unsaved/Unpublished draft changes' : ''}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowRevisions((s) => !s)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DED2] px-3.5 py-2 text-xs font-medium text-[#0D1F38] hover:border-[#B79A6B]"
          >
            <History className="h-3.5 w-3.5" />
            <span>Revisions ({revisions.length})</span>
          </button>
          <a
            href={`/admin/pages/preview/${encodeURIComponent(page.pageKey)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5DED2] px-3.5 py-2 text-xs font-medium text-[#0D1F38] hover:border-[#B79A6B]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Preview Draft</span>
          </a>
        </div>
      </div>

      {showRevisions && (
        <div className="rounded-2xl border border-[#E5DED2] bg-white p-5 shadow-xs">
          <h3 className="text-sm font-semibold text-[#0D1F38]">
            Revision History
          </h3>
          <ul className="mt-3 space-y-2 text-xs">
            {revisions.map((rev) => (
              <li
                key={rev.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EFE9DE] bg-[#FAF8F3] px-4 py-2.5"
              >
                <div>
                  <p className="font-semibold text-[#0D1F38]">
                    v{rev.version}{' '}
                    {rev.isPublishedSnapshot && (
                      <span className="ml-1 rounded-full bg-[#EEF8F2] px-2 py-0.5 text-[10px] text-[#1F6B48]">
                        Live Published
                      </span>
                    )}
                  </p>
                  <p className="text-[#555049]">
                    {rev.changeSummary || 'Published update'} ·{' '}
                    {rev.createdBy?.fullName || 'System'} ·{' '}
                    {new Date(rev.createdAt).toLocaleString()}
                  </p>
                </div>
                {canPublish && !rev.isPublishedSnapshot && (
                  <button
                    type="button"
                    onClick={() => void onRestore(rev.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E5DED2] bg-white px-3 py-1.5 text-xs font-medium text-[#0D1F38] hover:border-[#B79A6B]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Restore to Draft</span>
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      {page.sections.map((section) => (
        <SectionEditorCard
          key={`${page.pageKey}-${section.sectionKey}-${page.updatedAt}`}
          section={section}
          canEdit={canEdit}
          onSave={(payload) => onSaveSection(section.sectionKey, payload)}
        />
      ))}

      {canPublish && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5DED2] bg-[#FAF8F3] p-5">
          <div className="flex-1 min-w-[240px]">
            <label
              htmlFor="page-publish-summary"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
            >
              Publish Change Summary (Optional)
            </label>
            <input
              id="page-publish-summary"
              type="text"
              value={changeSummary}
              onChange={(e) => setChangeSummary(e.target.value)}
              placeholder="e.g. Updated homepage hero copy and leadership bio"
              className="w-full rounded-xl border border-[#E5DED2] bg-white px-3.5 py-2 text-sm text-[#0D1F38]"
            />
          </div>
          <button
            type="button"
            disabled={publishing}
            onClick={() => void handlePublish()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0D1F38] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#163156] disabled:opacity-60"
          >
            {page.hasDraftChanges ? (
              <Send className="h-4 w-4" />
            ) : (
              <CheckCircle2 className="h-4 w-4" />
            )}
            <span>{publishing ? 'Publishing...' : 'Publish Page Changes'}</span>
          </button>
        </div>
      )}
    </div>
  );
}
