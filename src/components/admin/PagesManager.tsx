'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileEdit,
  Search,
} from 'lucide-react';
import { useAdmin } from '@/components/admin/AdminContext';
import { PageEditor } from '@/components/admin/PageEditor';
import type {
  AdminPageDetail,
  AdminPageRevisionItem,
  AdminPageSummary,
} from '@/lib/admin/types';

export function PagesManager() {
  const { admin, activeSite } = useAdmin();
  const isEmpireActive = activeSite?.key === 'skd-empire';
  const canEdit =
    admin.role === 'SUPER_ADMIN' ||
    activeSite?.role === 'ADMIN' ||
    activeSite?.role === 'EDITOR';
  const canPublish =
    admin.role === 'SUPER_ADMIN' || activeSite?.role === 'ADMIN';

  const [pages, setPages] = useState<AdminPageSummary[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [selectedPage, setSelectedPage] = useState<AdminPageDetail | null>(null);
  const [revisions, setRevisions] = useState<AdminPageRevisionItem[]>([]);

  const refreshList = useCallback(async () => {
    if (!isEmpireActive) return;
    try {
      const res = await fetch('/api/admin/pages');
      if (!res.ok) throw new Error('Failed to load controlled pages.');
      const data = (await res.json()) as { items: AdminPageSummary[] };
      setPages(data.items);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load pages.');
    } finally {
      setLoading(false);
    }
  }, [isEmpireActive]);

  useEffect(() => {
    if (!isEmpireActive) return;
    let cancelled = false;
    fetch('/api/admin/pages')
      .then(async (res) => {
        if (!res.ok) throw new Error('Failed to load controlled pages.');
        return (await res.json()) as { items: AdminPageSummary[] };
      })
      .then((data) => {
        if (cancelled) return;
        setPages(data.items);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unable to load pages.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isEmpireActive]);

  async function openPage(pageKey: string) {
    setError(null);
    setNotice(null);
    try {
      const [pageRes, revRes] = await Promise.all([
        fetch(`/api/admin/pages/${encodeURIComponent(pageKey)}`),
        fetch(`/api/admin/pages/${encodeURIComponent(pageKey)}/revisions`),
      ]);
      if (!pageRes.ok) throw new Error('Failed to load page details.');
      const pageData = (await pageRes.json()) as AdminPageDetail;
      const revData = revRes.ok
        ? ((await revRes.json()) as { revisions: AdminPageRevisionItem[] })
        : { revisions: [] };
      setSelectedPage(pageData);
      setRevisions(revData.revisions);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to open page.');
    }
  }

  async function handleSaveSection(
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
  ) {
    if (!selectedPage) return;
    setError(null);
    setNotice(null);
    const res = await fetch(
      `/api/admin/pages/${encodeURIComponent(selectedPage.pageKey)}/sections/${encodeURIComponent(sectionKey)}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
    );
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { message?: string };
      const msg = body.message || 'Failed to save section draft.';
      setError(msg);
      throw new Error(msg);
    }
    setNotice('Section draft saved. Preview or publish when ready.');
    await openPage(selectedPage.pageKey);
    await refreshList();
  }

  async function handlePublish(changeSummary: string) {
    if (!selectedPage) return;
    setError(null);
    setNotice(null);
    const res = await fetch(
      `/api/admin/pages/${encodeURIComponent(selectedPage.pageKey)}/publish`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ changeSummary: changeSummary || undefined }),
      },
    );
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { message?: string };
      setError(body.message || 'Publish failed.');
      return;
    }
    setNotice('Page published and public route cache revalidated.');
    await openPage(selectedPage.pageKey);
    await refreshList();
  }

  async function handleRestore(revisionId: string) {
    if (!selectedPage) return;
    setError(null);
    setNotice(null);
    const res = await fetch(
      `/api/admin/pages/${encodeURIComponent(selectedPage.pageKey)}/restore`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ revisionId }),
      },
    );
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { message?: string };
      setError(body.message || 'Restore failed.');
      return;
    }
    setNotice('Revision restored into draft. Preview and publish to make it live.');
    await openPage(selectedPage.pageKey);
    await refreshList();
  }

  if (!isEmpireActive) {
    return (
      <div className="rounded-2xl border border-[#E5DED2] bg-white p-8 text-center">
        <p className="text-sm font-medium text-[#0D1F38]">
          Pages Management is currently scoped to SKD Empire (`skd-empire`).
        </p>
      </div>
    );
  }

  const filtered = pages.filter((p) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.routePath.toLowerCase().includes(q) ||
      p.pageKey.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-[#B79A6B]">
          SKD Empire Controlled Content
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0D1F38]">
          Pages Management
        </h1>
        <p className="mt-1 text-xs text-[#777168]">
          Edit approved copy, leadership profiles, and legal documents within existing design-locked page layouts.
        </p>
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

      {selectedPage ? (
        <PageEditor
          page={selectedPage}
          revisions={revisions}
          canEdit={canEdit}
          canPublish={canPublish}
          onSaveSection={handleSaveSection}
          onPublish={handlePublish}
          onRestore={handleRestore}
          onBack={() => {
            setSelectedPage(null);
            setNotice(null);
          }}
        />
      ) : (
        <>
          <div className="rounded-2xl border border-[#E5DED2] bg-white p-4 shadow-xs">
            <div className="relative max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777168]" />
              <input
                type="text"
                aria-label="Search pages"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search pages by title or route..."
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] py-2 pl-9 pr-3 text-sm text-[#0D1F38]"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#E5DED2] bg-white shadow-xs">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-[#E5DED2] bg-[#FAF8F3] text-[11px] font-semibold uppercase tracking-wider text-[#777168]">
                <tr>
                  <th className="px-4 py-3">Page</th>
                  <th className="px-4 py-3">Route</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Draft State</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EBE2]">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-xs text-[#777168]">
                      Loading controlled pages...
                    </td>
                  </tr>
                ) : (
                  filtered.map((p) => (
                    <tr key={p.pageKey} className="hover:bg-[#FAF8F3]/60">
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#0D1F38]">{p.title}</p>
                        <p className="text-xs text-[#777168]">
                          {p.sectionCount} editable section(s)
                        </p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-[#555049]">
                        {p.routePath}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <span className="rounded-full bg-[#EEF8F2] px-2.5 py-1 font-medium text-[#1F6B48]">
                          {p.publishStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs">
                        {p.hasDraftChanges ? (
                          <span className="rounded-full bg-[#FDF7EC] px-2.5 py-1 font-medium text-[#8A6E42]">
                            Draft changes pending
                          </span>
                        ) : (
                          <span className="text-[#777168]">In sync</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-xs text-[#777168]">
                        {p.updatedAt
                          ? new Date(p.updatedAt).toLocaleDateString()
                          : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <a
                            href={`/admin/pages/preview/${encodeURIComponent(p.pageKey)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-[#E5DED2] px-2.5 py-1.5 text-xs font-medium text-[#555049] hover:border-[#B79A6B]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>Preview</span>
                          </a>
                          <button
                            type="button"
                            onClick={() => void openPage(p.pageKey)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D1F38] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#163156]"
                          >
                            <FileEdit className="h-3.5 w-3.5" />
                            <span>Edit Page</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
