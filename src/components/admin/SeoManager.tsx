'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  FileText,
  Globe,
  Info,
  Pencil,
  SearchCheck,
} from 'lucide-react';
import { useAdmin } from '@/components/admin/AdminContext';
import { SeoEditor, type SeoEditorValues } from '@/components/admin/SeoEditor';
import type {
  SeoOverviewResponse,
  SeoPageEntry,
  SeoProjectEntry,
} from '@/lib/admin/types';

type SeoTab = 'website' | 'pages' | 'projects';

export function SeoManager() {
  const { admin, activeSite } = useAdmin();
  const isEmpireActive = activeSite?.key === 'skd-empire';
  const canEdit =
    admin.role === 'SUPER_ADMIN' ||
    activeSite?.role === 'ADMIN' ||
    activeSite?.role === 'EDITOR';

  const [tab, setTab] = useState<SeoTab>('website');
  const [data, setData] = useState<SeoOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [editingPage, setEditingPage] = useState<SeoPageEntry | null>(null);
  const [editingProject, setEditingProject] = useState<SeoProjectEntry | null>(null);

  const refreshOverview = useCallback(async () => {
    if (!isEmpireActive) return;
    try {
      const res = await fetch('/api/admin/seo');
      if (!res.ok) {
        throw new Error('Failed to load SEO configuration.');
      }
      const payload = (await res.json()) as SeoOverviewResponse;
      setData(payload);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load SEO data.');
    } finally {
      setLoading(false);
    }
  }, [isEmpireActive]);

  useEffect(() => {
    if (!isEmpireActive) {
      return;
    }
    let cancelled = false;
    fetch('/api/admin/seo')
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to load SEO configuration.');
        return (await res.json()) as SeoOverviewResponse;
      })
      .then((payload) => {
        if (cancelled) return;
        setData(payload);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unable to load SEO data.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isEmpireActive]);

  async function saveGlobal(values: SeoEditorValues) {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch('/api/admin/seo/global', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          siteName: values.siteName?.trim() || 'SKD Empire',
          title: values.title.trim(),
          description: values.description.trim() || undefined,
          canonicalUrl: values.canonicalUrl.trim() || undefined,
          ogTitle: values.ogTitle.trim() || undefined,
          ogDescription: values.ogDescription.trim() || undefined,
          ogImageMediaId: values.ogImageMediaId || null,
          ogImageUrl: values.ogImageMediaId ? null : values.ogImageUrl.trim() || null,
          twitterTitle: values.twitterTitle.trim() || undefined,
          twitterDescription: values.twitterDescription.trim() || undefined,
          twitterCard: values.twitterCard,
          noIndex: values.noIndex,
          noFollow: values.noFollow,
        }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(body.message || 'Failed to update Website SEO.');
      }
      setNotice('Website SEO updated and public metadata cache revalidated.');
      await refreshOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  }

  async function savePage(pageKey: string, values: SeoEditorValues) {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/seo/pages/${encodeURIComponent(pageKey)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: values.title.trim(),
          description: values.description.trim() || undefined,
          canonicalUrl: values.canonicalUrl.trim() || undefined,
          ogTitle: values.ogTitle.trim() || undefined,
          ogDescription: values.ogDescription.trim() || undefined,
          ogImageMediaId: values.ogImageMediaId || null,
          ogImageUrl: values.ogImageMediaId ? null : values.ogImageUrl.trim() || null,
          twitterTitle: values.twitterTitle.trim() || undefined,
          twitterDescription: values.twitterDescription.trim() || undefined,
          twitterCard: values.twitterCard,
          noIndex: values.noIndex,
          noFollow: values.noFollow,
        }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(body.message || 'Failed to update Page SEO.');
      }
      setEditingPage(null);
      setNotice('Page SEO updated and route cache revalidated.');
      await refreshOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  }

  async function saveProject(projectId: string, values: SeoEditorValues) {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/seo/projects/${encodeURIComponent(projectId)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: values.title.trim(),
            description: values.description.trim() || undefined,
            canonicalUrl: values.canonicalUrl.trim() || undefined,
            ogTitle: values.ogTitle.trim() || undefined,
            ogDescription: values.ogDescription.trim() || undefined,
            ogImageMediaId: values.ogImageMediaId || null,
            ogImageUrl: values.ogImageMediaId ? null : values.ogImageUrl.trim() || null,
            twitterTitle: values.twitterTitle.trim() || undefined,
            twitterDescription: values.twitterDescription.trim() || undefined,
            twitterCard: values.twitterCard,
            noIndex: values.noIndex,
            noFollow: values.noFollow,
          }),
        },
      );
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(body.message || 'Failed to update Project SEO.');
      }
      setEditingProject(null);
      setNotice('Project SEO updated and sitemap revalidated.');
      await refreshOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  }

  if (!isEmpireActive) {
    return (
      <div className="rounded-2xl border border-[#E5DED2] bg-white p-8 text-center">
        <p className="text-sm font-medium text-[#0D1F38]">
          SEO Management is currently scoped to SKD Empire (`skd-empire`).
        </p>
        <p className="mt-1 text-xs text-[#777168]">
          Switch to SKD Empire in the site selector to manage search metadata.
        </p>
      </div>
    );
  }

  if (loading && !data) {
    return (
      <div className="rounded-2xl border border-[#E5DED2] bg-white p-8 text-sm text-[#777168]">
        Loading SEO configuration...
      </div>
    );
  }

  const baseUrl = data?.global.canonicalUrl || 'https://skdempire.com';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B79A6B]">
            SKD Empire Search &amp; Discovery
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0D1F38]">
            SEO Management
          </h1>
          <p className="mt-1 text-xs text-[#777168]">
            Manage global defaults, page metadata, project SEO, social cards, XML sitemap, and indexing rules.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <a
            href="/sitemap.xml"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-[#E5DED2] bg-white px-3.5 py-2 font-medium text-[#0D1F38] hover:border-[#B79A6B]"
          >
            View /sitemap.xml
          </a>
          <a
            href="/robots.txt"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl border border-[#E5DED2] bg-white px-3.5 py-2 font-medium text-[#0D1F38] hover:border-[#B79A6B]"
          >
            View /robots.txt
          </a>
        </div>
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

      {/* SEO Validation Warnings */}
      {data && data.warnings.length > 0 && (
        <div className="rounded-2xl border border-[#E5DED2] bg-white p-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0D1F38]">
            <SearchCheck className="h-4 w-4 text-[#B79A6B]" />
            <span>SEO Validation Checks ({data.warnings.length} notices)</span>
          </div>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {data.warnings.slice(0, 6).map((w, idx) => (
              <li
                key={`${w.targetKey}-${w.code}-${idx}`}
                className="flex items-start gap-2 rounded-xl border border-[#EFE9DE] bg-[#FAF8F3] px-3 py-2 text-xs text-[#555049]"
              >
                {w.severity === 'warning' ? (
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8A6E42]" />
                ) : (
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#777168]" />
                )}
                <span>
                  <strong className="text-[#0D1F38]">{w.targetLabel}:</strong>{' '}
                  {w.message}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E5DED2] pb-3">
        <button
          type="button"
          onClick={() => {
            setTab('website');
            setEditingPage(null);
            setEditingProject(null);
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            tab === 'website'
              ? 'bg-[#0D1F38] text-white'
              : 'bg-white text-[#555049] border border-[#E5DED2] hover:border-[#B79A6B]'
          }`}
        >
          <Globe className="h-3.5 w-3.5" />
          <span>Website SEO</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('pages');
            setEditingProject(null);
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            tab === 'pages'
              ? 'bg-[#0D1F38] text-white'
              : 'bg-white text-[#555049] border border-[#E5DED2] hover:border-[#B79A6B]'
          }`}
        >
          <FileText className="h-3.5 w-3.5" />
          <span>Page SEO ({data?.pages.length ?? 0})</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('projects');
            setEditingPage(null);
          }}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
            tab === 'projects'
              ? 'bg-[#0D1F38] text-white'
              : 'bg-white text-[#555049] border border-[#E5DED2] hover:border-[#B79A6B]'
          }`}
        >
          <Building2 className="h-3.5 w-3.5" />
          <span>Project SEO ({data?.projects.length ?? 0})</span>
        </button>
      </div>

      {/* Tab Content */}
      {tab === 'website' && data && (
        <SeoEditor
          key={`global-${data.global.updatedAt ?? 'default'}`}
          heading="Global Website SEO"
          subheading="Fallback title, description, canonical base domain, Open Graph image, and indexing defaults."
          previewPath="/"
          baseUrl={baseUrl}
          isGlobal
          canEdit={canEdit}
          saving={saving}
          mediaOptions={data.mediaOptions}
          initialValues={{
            siteName: data.global.siteName ?? 'SKD Empire',
            title: data.global.title ?? '',
            description: data.global.description ?? '',
            canonicalUrl: data.global.canonicalUrl ?? 'https://skdempire.com',
            ogTitle: data.global.ogTitle ?? '',
            ogDescription: data.global.ogDescription ?? '',
            ogImageMediaId: data.global.ogImageMediaId,
            ogImageUrl: data.global.ogImageUrl ?? '',
            twitterTitle: data.global.twitterTitle ?? '',
            twitterDescription: data.global.twitterDescription ?? '',
            twitterCard: data.global.twitterCard ?? 'summary_large_image',
            noIndex: data.global.noIndex,
            noFollow: data.global.noFollow,
          }}
          onSave={saveGlobal}
        />
      )}

      {tab === 'pages' && data && (
        <div className="space-y-6">
          {editingPage && (
            <SeoEditor
              key={`page-${editingPage.pageKey}-${editingPage.seo?.updatedAt ?? 'default'}`}
              heading={`Edit Page SEO: ${editingPage.pageName}`}
              subheading={`Route: ${editingPage.routePath}`}
              previewPath={editingPage.routePath}
              baseUrl={baseUrl}
              canEdit={canEdit}
              saving={saving}
              mediaOptions={data.mediaOptions}
              initialValues={{
                title: editingPage.seo?.title ?? editingPage.defaultTitle,
                description:
                  editingPage.seo?.description ?? editingPage.defaultDescription,
                canonicalUrl: editingPage.seo?.canonicalUrl ?? '',
                ogTitle: editingPage.seo?.ogTitle ?? '',
                ogDescription: editingPage.seo?.ogDescription ?? '',
                ogImageMediaId: editingPage.seo?.ogImageMediaId ?? null,
                ogImageUrl: editingPage.seo?.ogImageUrl ?? '',
                twitterTitle: editingPage.seo?.twitterTitle ?? '',
                twitterDescription: editingPage.seo?.twitterDescription ?? '',
                twitterCard: editingPage.seo?.twitterCard ?? 'summary_large_image',
                noIndex: editingPage.seo?.noIndex ?? false,
                noFollow: editingPage.seo?.noFollow ?? false,
              }}
              onSave={(vals) => savePage(editingPage.pageKey, vals)}
              onCancel={() => setEditingPage(null)}
            />
          )}

          <div className="overflow-x-auto rounded-2xl border border-[#E5DED2] bg-white shadow-xs">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[#E5DED2] bg-[#FAF8F3] text-[11px] font-semibold uppercase tracking-wider text-[#777168]">
                <tr>
                  <th className="px-4 py-3">Page</th>
                  <th className="px-4 py-3">Route</th>
                  <th className="px-4 py-3">SEO Title &amp; Description</th>
                  <th className="px-4 py-3">Indexing</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EBE2]">
                {data.pages.map((p) => (
                  <tr key={p.pageKey} className="hover:bg-[#FAF8F3]/60">
                    <td className="px-4 py-3 font-medium text-[#0D1F38]">
                      {p.pageName}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#555049]">
                      {p.routePath}
                    </td>
                    <td className="max-w-md px-4 py-3">
                      <p className="truncate font-medium text-[#0D1F38]">
                        {p.seo?.title ?? p.defaultTitle}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#777168]">
                        {p.seo?.description ?? p.defaultDescription}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {p.seo?.noIndex ? (
                        <span className="rounded-full bg-[#FDF2F4] px-2.5 py-1 font-medium text-[#8B2635]">
                          noindex
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#EEF8F2] px-2.5 py-1 font-medium text-[#1F6B48]">
                          index
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#777168]">
                      {p.seo?.updatedAt
                        ? new Date(p.seo.updatedAt).toLocaleDateString()
                        : 'Default'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setEditingPage(p)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DED2] px-3 py-1.5 text-xs font-medium text-[#0D1F38] hover:border-[#B79A6B]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        <span>Edit</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'projects' && data && (
        <div className="space-y-6">
          {editingProject && (
            <SeoEditor
              key={`proj-${editingProject.projectId}-${editingProject.seo?.updatedAt ?? 'default'}`}
              heading={`Edit Project SEO: ${editingProject.name}`}
              subheading={`Slug: /projects/${editingProject.slug} · Status: ${editingProject.publishStatus}`}
              previewPath={`/projects/${editingProject.slug}`}
              baseUrl={baseUrl}
              canEdit={canEdit}
              saving={saving}
              mediaOptions={data.mediaOptions}
              initialValues={{
                title: editingProject.seo?.title ?? editingProject.defaultTitle,
                description:
                  editingProject.seo?.description ??
                  editingProject.defaultDescription,
                canonicalUrl: editingProject.seo?.canonicalUrl ?? '',
                ogTitle: editingProject.seo?.ogTitle ?? '',
                ogDescription: editingProject.seo?.ogDescription ?? '',
                ogImageMediaId: editingProject.seo?.ogImageMediaId ?? null,
                ogImageUrl:
                  editingProject.seo?.ogImageUrl ??
                  editingProject.defaultOgImageUrl ??
                  '',
                twitterTitle: editingProject.seo?.twitterTitle ?? '',
                twitterDescription: editingProject.seo?.twitterDescription ?? '',
                twitterCard:
                  editingProject.seo?.twitterCard ?? 'summary_large_image',
                noIndex: editingProject.seo?.noIndex ?? false,
                noFollow: editingProject.seo?.noFollow ?? false,
              }}
              onSave={(vals) => saveProject(editingProject.projectId, vals)}
              onCancel={() => setEditingProject(null)}
            />
          )}

          <div className="overflow-x-auto rounded-2xl border border-[#E5DED2] bg-white shadow-xs">
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-[#E5DED2] bg-[#FAF8F3] text-[11px] font-semibold uppercase tracking-wider text-[#777168]">
                <tr>
                  <th className="px-4 py-3">Project</th>
                  <th className="px-4 py-3">Publish Status</th>
                  <th className="px-4 py-3">SEO Title &amp; Description</th>
                  <th className="px-4 py-3">Indexing</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EBE2]">
                {data.projects.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-xs text-[#777168]"
                    >
                      No CMS projects found for SKD Empire yet.
                    </td>
                  </tr>
                ) : (
                  data.projects.map((proj) => (
                    <tr key={proj.projectId} className="hover:bg-[#FAF8F3]/60">
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#0D1F38]">{proj.name}</p>
                        <p className="font-mono text-xs text-[#777168]">
                          /projects/{proj.slug}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <span
                          className={`rounded-full px-2.5 py-1 font-medium ${
                            proj.publishStatus === 'PUBLISHED'
                              ? 'bg-[#EEF8F2] text-[#1F6B48]'
                              : 'bg-[#F5F1E8] text-[#777168]'
                          }`}
                        >
                          {proj.publishStatus}
                        </span>
                      </td>
                      <td className="max-w-md px-4 py-3">
                        <p className="truncate font-medium text-[#0D1F38]">
                          {proj.seo?.title ?? proj.defaultTitle}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-[#777168]">
                          {proj.seo?.description ?? proj.defaultDescription}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {!proj.isIndexEligible ? (
                          <span className="rounded-full bg-[#F5F1E8] px-2.5 py-1 font-medium text-[#777168]">
                            Excluded ({proj.publishStatus.toLowerCase()})
                          </span>
                        ) : proj.seo?.noIndex ? (
                          <span className="rounded-full bg-[#FDF2F4] px-2.5 py-1 font-medium text-[#8B2635]">
                            noindex
                          </span>
                        ) : (
                          <span className="rounded-full bg-[#EEF8F2] px-2.5 py-1 font-medium text-[#1F6B48]">
                            Eligible
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => setEditingProject(proj)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5DED2] px-3 py-1.5 text-xs font-medium text-[#0D1F38] hover:border-[#B79A6B]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit SEO</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
