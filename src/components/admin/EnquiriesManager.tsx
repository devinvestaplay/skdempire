'use client';

import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Inbox,
  MessageSquarePlus,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type {
  AdminUserSummary,
  EnquiryDetail,
  EnquiryListItem,
  EnquirySource,
  EnquiryStatus,
  EnquirySummary,
} from '@/lib/admin/types';
import { useAdmin } from './AdminContext';

const STATUS_OPTIONS: EnquiryStatus[] = [
  'NEW',
  'CONTACTED',
  'FOLLOW_UP',
  'QUALIFIED',
  'SITE_VISIT_SCHEDULED',
  'CONVERTED',
  'CLOSED',
  'SPAM',
];

const SOURCE_OPTIONS: EnquirySource[] = [
  'GENERAL_ENQUIRY',
  'PROJECT_ENQUIRY',
  'BROCHURE_DOWNLOAD',
  'CONTACT_FORM',
  'WEB_MODAL',
  'WHATSAPP_ASSISTANT',
  'CONTACT_PAGE',
  'ADMIN_MANUAL',
  'OTHER',
];

function formatLabel(val: string): string {
  return val
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function EnquiriesManager() {
  const { admin, activeSite } = useAdmin();
  const isEmpireActive = activeSite?.key === 'skd-empire';
  const canEdit =
    admin.role === 'SUPER_ADMIN' ||
    activeSite?.role === 'ADMIN' ||
    activeSite?.role === 'EDITOR';
  const canAdmin =
    admin.role === 'SUPER_ADMIN' || activeSite?.role === 'ADMIN';

  const [summary, setSummary] = useState<EnquirySummary | null>(null);
  const [items, setItems] = useState<EnquiryListItem[]>([]);
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [sort, setSort] = useState<'newest' | 'oldest'>('newest');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Detail modal state
  const [detail, setDetail] = useState<EnquiryDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [editStatus, setEditStatus] = useState<EnquiryStatus>('NEW');
  const [editStatusReason, setEditStatusReason] = useState('');
  const [editAssignee, setEditAssignee] = useState('');
  const [editFollowUp, setEditFollowUp] = useState('');
  const [noteText, setNoteText] = useState('');
  const [savingDetail, setSavingDetail] = useState(false);

  const buildQuery = useCallback(() => {
    const params = new URLSearchParams();
    params.set('page', String(page));
    params.set('limit', '20');
    params.set('sort', sort);
    if (search.trim()) params.set('search', search.trim());
    if (statusFilter) params.set('status', statusFilter);
    if (sourceFilter) params.set('source', sourceFilter);
    if (fromDate) params.set('fromDate', new Date(fromDate).toISOString());
    if (toDate) params.set('toDate', new Date(`${toDate}T23:59:59.999Z`).toISOString());
    return params.toString();
  }, [page, sort, search, statusFilter, sourceFilter, fromDate, toDate]);

  const refreshList = useCallback(async () => {
    if (!isEmpireActive) return;
    try {
      const [sumRes, listRes] = await Promise.all([
        fetch('/api/admin/enquiries/summary'),
        fetch(`/api/admin/enquiries?${buildQuery()}`),
      ]);
      if (sumRes.ok) {
        const s = (await sumRes.json()) as { summary: EnquirySummary };
        setSummary(s.summary);
      }
      if (!listRes.ok) {
        const err = (await listRes.json().catch(() => ({}))) as { message?: string };
        throw new Error(err.message || 'Failed to load enquiries.');
      }
      const l = (await listRes.json()) as {
        items: EnquiryListItem[];
        pagination: { totalPages: number; total: number };
      };
      setItems(l.items);
      setTotalPages(l.pagination.totalPages);
      setTotal(l.pagination.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load enquiries.');
    } finally {
      setLoading(false);
    }
  }, [isEmpireActive, buildQuery]);

  useEffect(() => {
    if (!isEmpireActive) return;
    let cancelled = false;

    Promise.all([
      fetch('/api/admin/enquiries/summary'),
      fetch(`/api/admin/enquiries?${buildQuery()}`),
      canAdmin ? fetch('/api/admin/users') : Promise.resolve(null),
    ])
      .then(async ([sumRes, listRes, usersRes]) => {
        if (!listRes.ok) {
          const err = (await listRes.json().catch(() => ({}))) as { message?: string };
          throw new Error(err.message || 'Failed to load enquiries.');
        }
        const sumData = sumRes.ok
          ? ((await sumRes.json()) as { summary: EnquirySummary })
          : { summary: null };
        const listData = (await listRes.json()) as {
          items: EnquiryListItem[];
          pagination: { totalPages: number; total: number };
        };
        const usersData =
          usersRes && usersRes.ok
            ? ((await usersRes.json()) as { users: AdminUserSummary[] })
            : { users: [] };
        return { sumData, listData, usersData };
      })
      .then(({ sumData, listData, usersData }) => {
        if (cancelled) return;
        setError(null);
        setSummary(sumData.summary);
        setItems(listData.items);
        setTotalPages(listData.pagination.totalPages);
        setTotal(listData.pagination.total);
        setUsers(usersData.users ?? []);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unable to load enquiries.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isEmpireActive, buildQuery, canAdmin]);

  async function openDetail(id: string) {
    setDetailLoading(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`);
      if (!res.ok) {
        throw new Error('Failed to load enquiry details.');
      }
      const data = (await res.json()) as EnquiryDetail;
      setDetail(data);
      setEditStatus(data.status);
      setEditStatusReason('');
      setEditAssignee(data.assignedTo?.id ?? '');
      setEditFollowUp(
        data.followUpAt ? data.followUpAt.slice(0, 16) : '',
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load enquiry.');
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleUpdateEnquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!detail || !canEdit) return;
    setSavingDetail(true);
    setError(null);
    setNotice(null);

    try {
      const res = await fetch(
        `/api/admin/enquiries/${encodeURIComponent(detail.id)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            status: editStatus,
            statusReason: editStatusReason.trim() || undefined,
            ...(canAdmin ? { assignedToId: editAssignee || null } : {}),
            followUpAt: editFollowUp ? new Date(editFollowUp).toISOString() : null,
          }),
        },
      );
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(err.message || 'Failed to update enquiry.');
      }
      await openDetail(detail.id);
      await refreshList();
      setNotice('Enquiry management fields updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setSavingDetail(false);
    }
  }

  async function handleAddNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!detail || !canEdit || !noteText.trim()) return;
    setSavingDetail(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/enquiries/${encodeURIComponent(detail.id)}/notes`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ note: noteText.trim() }),
        },
      );
      if (!res.ok) {
        throw new Error('Failed to add internal note.');
      }
      setNoteText('');
      await openDetail(detail.id);
      await refreshList();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add note.');
    } finally {
      setSavingDetail(false);
    }
  }

  async function handleAnonymize(id: string) {
    if (!canAdmin) return;
    if (
      typeof window !== 'undefined' &&
      !window.confirm('Anonymize personal data for this lead? This cannot be undone.')
    ) {
      return;
    }
    setSavingDetail(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/enquiries/${encodeURIComponent(id)}/anonymize`,
        { method: 'POST' },
      );
      if (!res.ok) {
        throw new Error('Failed to anonymize enquiry.');
      }
      await openDetail(id);
      await refreshList();
      setNotice('Lead personal data anonymized.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Anonymization failed.');
    } finally {
      setSavingDetail(false);
    }
  }

  if (!isEmpireActive) {
    return (
      <div className="rounded-2xl border border-[#E5DED2] bg-white p-8 text-center shadow-xs">
        <p className="text-base font-semibold text-[#0D1F38]">
          SKD Empire Scope Required
        </p>
        <p className="mt-1.5 text-sm text-[#777168]">
          Enquiries Management is scoped exclusively to SKD Empire (skd-empire).
        </p>
      </div>
    );
  }

  const summaryCards = summary
    ? [
        { label: 'Total Enquiries', value: summary.totalEnquiries },
        { label: 'New Enquiries', value: summary.newEnquiries },
        { label: 'Contacted Leads', value: summary.contactedLeads },
        { label: 'Follow-ups Due', value: summary.followUpsDue },
        { label: 'Converted Leads', value: summary.convertedLeads },
        { label: 'Brochure Requests', value: summary.brochureRequests },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B79A6B]">
            SKD Empire CRM
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0D1F38]">
            Enquiries &amp; Lead Management
          </h1>
        </div>

        {canAdmin && (
          <a
            href={`/api/admin/enquiries/export?${buildQuery()}`}
            className="inline-flex items-center gap-2 rounded-xl border border-[#E5DED2] bg-white px-4 py-2.5 text-sm font-semibold text-[#0D1F38] shadow-xs transition hover:border-[#B79A6B]"
          >
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </a>
        )}
      </div>

      {/* Summary Metrics */}
      {summary && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {summaryCards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-[#E5DED2] bg-white p-4 shadow-xs"
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#777168]">
                {card.label}
              </p>
              <p className="mt-2 text-2xl font-semibold text-[#0D1F38]">
                {card.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Search & Filters */}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-[#E5DED2] bg-white p-4 shadow-xs sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777168]" />
          <input
            type="search"
            aria-label="Search enquiries"
            placeholder="Search name, email, phone, project..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] py-2 pl-9 pr-3 text-sm text-[#0D1F38]"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3 py-2 text-sm text-[#0D1F38]"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {formatLabel(s)}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by source"
          value={sourceFilter}
          onChange={(e) => {
            setSourceFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3 py-2 text-sm text-[#0D1F38]"
        >
          <option value="">All Sources</option>
          {SOURCE_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {formatLabel(s)}
            </option>
          ))}
        </select>

        <input
          type="date"
          aria-label="From date"
          value={fromDate}
          onChange={(e) => {
            setFromDate(e.target.value);
            setPage(1);
          }}
          className="rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3 py-2 text-sm text-[#0D1F38]"
        />

        <select
          aria-label="Sort order"
          value={sort}
          onChange={(e) => setSort(e.target.value as 'newest' | 'oldest')}
          className="rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3 py-2 text-sm text-[#0D1F38]"
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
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

      {notice && (
        <div
          role="status"
          className="flex items-center gap-3 rounded-2xl border border-[#1F6B4E]/20 bg-[#1F6B4E]/5 p-4 text-sm text-[#1F6B4E]"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Enquiries Table */}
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
              <Inbox className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-[#0D1F38]">
              No enquiries found
            </h2>
            <p className="mt-1 text-sm text-[#777168]">
              Website enquiries and brochure requests will appear here once submitted.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5DED2] bg-[#FAF8F3] text-xs uppercase tracking-wider text-[#777168]">
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Contact</th>
                  <th className="px-4 py-3 font-semibold">Interested Project</th>
                  <th className="px-4 py-3 font-semibold">Source</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Assigned</th>
                  <th className="px-4 py-3 font-semibold">Submitted</th>
                  <th className="px-4 py-3 text-right font-semibold">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DED2]">
                {items.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAF8F3]/60">
                    <td className="px-4 py-3 font-semibold text-[#0D1F38]">
                      {item.fullName}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#555049]">
                      <div>{item.mobile}</div>
                      <div className="text-[#777168]">{item.email}</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#0D1F38]">
                      <div>{item.projectNameSnapshot || 'General'}</div>
                      {item.brochureTitleSnapshot && (
                        <div className="text-[#8A6E42]">
                          Brochure: {item.brochureTitleSnapshot}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#555049]">
                      {formatLabel(item.source)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded-full bg-[#B79A6B]/15 px-2.5 py-0.5 text-xs font-semibold text-[#8A6E42]">
                        {formatLabel(item.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#555049]">
                      {item.assignedTo ? item.assignedTo.fullName : 'Unassigned'}
                    </td>
                    <td className="px-4 py-3 text-xs text-[#777168]">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => void openDetail(item.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#E5DED2] bg-white px-2.5 py-1.5 text-xs font-medium text-[#0D1F38] hover:border-[#B79A6B]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View</span>
                      </button>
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
            Showing {items.length} of {total} enquir{total === 1 ? 'y' : 'ies'}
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

      {/* Enquiry Details Panel */}
      {(detail || detailLoading) && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#0D1F38]/50 backdrop-blur-xs">
          <div className="h-full w-full max-w-xl overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5DED2] pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#B79A6B]">
                  Enquiry Details
                </p>
                <h2 className="mt-1 text-lg font-semibold text-[#0D1F38]">
                  {detail?.fullName || 'Loading...'}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close enquiry details"
                onClick={() => setDetail(null)}
                className="rounded-lg p-1.5 text-[#777168] hover:bg-[#FAF8F3]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {detail && (
              <div className="mt-5 space-y-6">
                {/* Customer & Project */}
                <div className="grid grid-cols-1 gap-4 rounded-xl border border-[#E5DED2] bg-[#FAF8F3] p-4 text-sm sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase text-[#777168]">
                      Email
                    </p>
                    <p className="mt-0.5 text-[#0D1F38]">{detail.email}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-[#777168]">
                      Phone
                    </p>
                    <p className="mt-0.5 text-[#0D1F38]">{detail.mobile}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-[#777168]">
                      Interested Project
                    </p>
                    <p className="mt-0.5 text-[#0D1F38]">
                      {detail.projectNameSnapshot || 'General Enquiry'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase text-[#777168]">
                      Source
                    </p>
                    <p className="mt-0.5 text-[#0D1F38]">
                      {formatLabel(detail.source)}
                    </p>
                  </div>
                  {detail.brochureTitleSnapshot && (
                    <div className="sm:col-span-2">
                      <p className="text-xs font-semibold uppercase text-[#777168]">
                        Brochure Requested
                      </p>
                      <p className="mt-0.5 text-[#8A6E42]">
                        {detail.brochureTitleSnapshot}
                      </p>
                    </div>
                  )}
                  {detail.message && (
                    <div className="sm:col-span-2">
                      <p className="text-xs font-semibold uppercase text-[#777168]">
                        Message
                      </p>
                      <p className="mt-0.5 text-[#555049]">{detail.message}</p>
                    </div>
                  )}
                </div>

                {/* Lead Management Form */}
                <form
                  onSubmit={handleUpdateEnquiry}
                  className="space-y-4 rounded-xl border border-[#E5DED2] p-4"
                >
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-[#0D1F38]">
                    <CalendarClock className="h-4 w-4 text-[#B79A6B]" />
                    <span>Lead Management</span>
                  </h3>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="detail-status"
                        className="mb-1 block text-xs font-semibold uppercase text-[#555049]"
                      >
                        Status
                      </label>
                      <select
                        id="detail-status"
                        disabled={!canEdit}
                        value={editStatus}
                        onChange={(e) =>
                          setEditStatus(e.target.value as EnquiryStatus)
                        }
                        className="w-full rounded-lg border border-[#E5DED2] bg-[#FAF8F3] px-3 py-2 text-sm"
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {formatLabel(s)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="detail-followup"
                        className="mb-1 block text-xs font-semibold uppercase text-[#555049]"
                      >
                        Follow-up Date
                      </label>
                      <input
                        id="detail-followup"
                        type="datetime-local"
                        disabled={!canEdit}
                        value={editFollowUp}
                        onChange={(e) => setEditFollowUp(e.target.value)}
                        className="w-full rounded-lg border border-[#E5DED2] bg-[#FAF8F3] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>

                  {canAdmin && (
                    <div>
                      <label
                        htmlFor="detail-assignee"
                        className="mb-1 block text-xs font-semibold uppercase text-[#555049]"
                      >
                        Assigned Sales User
                      </label>
                      <select
                        id="detail-assignee"
                        value={editAssignee}
                        onChange={(e) => setEditAssignee(e.target.value)}
                        className="w-full rounded-lg border border-[#E5DED2] bg-[#FAF8F3] px-3 py-2 text-sm"
                      >
                        <option value="">Unassigned</option>
                        {users.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.fullName} ({u.email})
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {canEdit && (
                    <div>
                      <label
                        htmlFor="detail-reason"
                        className="mb-1 block text-xs font-semibold uppercase text-[#555049]"
                      >
                        Status Change Note (Optional)
                      </label>
                      <input
                        id="detail-reason"
                        type="text"
                        value={editStatusReason}
                        onChange={(e) => setEditStatusReason(e.target.value)}
                        placeholder="e.g. Spoke with client, site visit requested"
                        className="w-full rounded-lg border border-[#E5DED2] bg-[#FAF8F3] px-3 py-2 text-sm"
                      />
                    </div>
                  )}

                  {canEdit && (
                    <div className="flex items-center justify-between pt-1">
                      {canAdmin && !detail.anonymizedAt ? (
                        <button
                          type="button"
                          onClick={() => void handleAnonymize(detail.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B2635] hover:underline"
                        >
                          <ShieldAlert className="h-3.5 w-3.5" />
                          <span>Anonymize Lead PII</span>
                        </button>
                      ) : (
                        <span />
                      )}
                      <button
                        type="submit"
                        disabled={savingDetail}
                        className="rounded-xl bg-[#0D1F38] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163156] disabled:opacity-60"
                      >
                        {savingDetail ? 'Saving...' : 'Update Lead'}
                      </button>
                    </div>
                  )}
                </form>

                {/* Internal Notes */}
                <div className="space-y-3 rounded-xl border border-[#E5DED2] p-4">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-[#0D1F38]">
                    <MessageSquarePlus className="h-4 w-4 text-[#B79A6B]" />
                    <span>Internal Notes ({detail.notes.length})</span>
                  </h3>

                  {canEdit && (
                    <form onSubmit={handleAddNote} className="flex gap-2">
                      <input
                        type="text"
                        aria-label="Add internal note"
                        placeholder="Write an internal note..."
                        value={noteText}
                        onChange={(e) => setNoteText(e.target.value)}
                        className="flex-1 rounded-lg border border-[#E5DED2] bg-[#FAF8F3] px-3 py-2 text-sm"
                      />
                      <button
                        type="submit"
                        disabled={savingDetail || !noteText.trim()}
                        className="rounded-lg bg-[#0D1F38] px-3.5 py-2 text-xs font-semibold text-white disabled:opacity-50"
                      >
                        Add Note
                      </button>
                    </form>
                  )}

                  <ul className="space-y-2 text-xs">
                    {detail.notes.map((n) => (
                      <li
                        key={n.id}
                        className="rounded-lg border border-[#E5DED2] bg-[#FAF8F3] p-3"
                      >
                        <p className="text-[#0D1F38]">{n.note}</p>
                        <p className="mt-1 text-[11px] text-[#777168]">
                          {n.author?.fullName || 'Admin'} ·{' '}
                          {new Date(n.createdAt).toLocaleString()}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Status History */}
                <div className="space-y-2 rounded-xl border border-[#E5DED2] p-4">
                  <h3 className="text-sm font-semibold text-[#0D1F38]">
                    Status History
                  </h3>
                  <ul className="space-y-2 text-xs">
                    {detail.statusHistory.map((h) => (
                      <li
                        key={h.id}
                        className="flex items-center justify-between border-b border-[#E5DED2] pb-2 last:border-b-0"
                      >
                        <div>
                          <span className="font-semibold text-[#0D1F38]">
                            {h.fromStatus ? `${formatLabel(h.fromStatus)} → ` : ''}
                            {formatLabel(h.toStatus)}
                          </span>
                          {h.reason && (
                            <p className="text-[#777168]">{h.reason}</p>
                          )}
                        </div>
                        <span className="text-[11px] text-[#777168]">
                          {new Date(h.createdAt).toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
