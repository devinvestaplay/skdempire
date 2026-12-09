'use client';

import {
  Activity,
  AlertCircle,
  Building2,
  FileCheck2,
  FileText,
  Image as ImageIcon,
  Inbox,
  RefreshCw,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type {
  DashboardOverview,
  RecentActivityItem,
  RecentActivityResponse,
} from '@/lib/admin/types';
import { useAdmin } from './AdminContext';

export function DashboardView() {
  const { activeSite } = useAdmin();

  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [activity, setActivity] = useState<RecentActivityItem[]>([]);
  const [loading, setLoading] = useState<boolean>(Boolean(activeSite));
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = useCallback(async (siteKey: string) => {
    const [overviewRes, activityRes] = await Promise.all([
      fetch(`/api/admin/dashboard/overview?site=${encodeURIComponent(siteKey)}`),
      fetch(
        `/api/admin/dashboard/recent-activity?site=${encodeURIComponent(siteKey)}&limit=15`,
      ),
    ]);

    if (!overviewRes.ok || !activityRes.ok) {
      const errBody = (await (!overviewRes.ok ? overviewRes : activityRes)
        .json()
        .catch(() => ({}))) as { message?: string };
      throw new Error(errBody.message || 'Failed to load dashboard metrics.');
    }

    const overviewData = (await overviewRes.json()) as DashboardOverview;
    const activityData = (await activityRes.json()) as RecentActivityResponse;

    return { overviewData, activityData };
  }, []);

  const handleRefresh = useCallback(
    async (siteKey: string) => {
      setLoading(true);
      setError(null);
      try {
        const { overviewData, activityData } = await fetchDashboardData(siteKey);
        setOverview(overviewData);
        setActivity(activityData.items ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to load dashboard data.');
      } finally {
        setLoading(false);
      }
    },
    [fetchDashboardData],
  );

  useEffect(() => {
    if (!activeSite) {
      return;
    }

    let cancelled = false;
    void fetchDashboardData(activeSite.key)
      .then(({ overviewData, activityData }) => {
        if (cancelled) return;
        setError(null);
        setOverview(overviewData);
        setActivity(activityData.items ?? []);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unable to load dashboard data.');
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeSite, fetchDashboardData]);

  if (!activeSite) {
    return (
      <div className="rounded-2xl border border-[#E5DED2] bg-white p-8 text-center shadow-xs">
        <p className="text-base font-semibold text-[#0D1F38]">No Site Access Assigned</p>
        <p className="mt-1 text-sm text-[#777168]">
          Your account does not currently have permissions for SKD Empire or SKD India.
        </p>
      </div>
    );
  }

  const metrics = overview
    ? [
        {
          label: 'Total Projects',
          value: overview.counts.totalProjects,
          icon: Building2,
          accent: 'text-[#0D1F38]',
        },
        {
          label: 'Published Projects',
          value: overview.counts.publishedProjects,
          icon: FileCheck2,
          accent: 'text-[#1F6B4E]',
        },
        {
          label: 'Draft Projects',
          value: overview.counts.draftProjects,
          icon: FileText,
          accent: 'text-[#8A6E42]',
        },
        {
          label: 'New Enquiries',
          value: overview.counts.newEnquiries,
          icon: Inbox,
          accent: 'text-[#0D1F38]',
        },
        {
          label: 'Total Enquiries',
          value: overview.counts.totalEnquiries,
          icon: Inbox,
          accent: 'text-[#555049]',
        },
        {
          label: 'Published Pages',
          value: overview.counts.publishedPages,
          icon: FileText,
          accent: 'text-[#0D1F38]',
        },
        {
          label: 'Media Assets',
          value: overview.counts.mediaAssets,
          icon: ImageIcon,
          accent: 'text-[#0D1F38]',
        },
        ...(overview.enquiryMetrics
          ? [
              {
                label: 'New Enquiries Today',
                value: overview.enquiryMetrics.newEnquiriesToday,
                icon: Inbox,
                accent: 'text-[#1F6B4E]',
              },
              {
                label: 'Pending Follow-ups',
                value: overview.enquiryMetrics.pendingFollowUps,
                icon: Inbox,
                accent: 'text-[#8A6E42]',
              },
            ]
          : []),
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B79A6B]">
            Overview
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0D1F38]">
            {activeSite.name} Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={() => void handleRefresh(activeSite.key)}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-xl border border-[#E5DED2] bg-white px-4 py-2 text-sm font-medium text-[#0D1F38] shadow-xs transition hover:border-[#B79A6B] disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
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

      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 7 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-2xl border border-[#E5DED2] bg-white p-5"
            />
          ))}
        </div>
      ) : (
        overview && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map((metric) => {
              const Icon = metric.icon;
              return (
                <div
                  key={metric.label}
                  className="rounded-2xl border border-[#E5DED2] bg-white p-5 shadow-xs transition hover:border-[#B79A6B]/60"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#777168]">
                      {metric.label}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FAF8F3] text-[#B79A6B]">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <p className={`mt-3 text-3xl font-semibold ${metric.accent}`}>
                    {metric.value}
                  </p>
                </div>
              );
            })}
          </div>
        )
      )}

      <section className="rounded-2xl border border-[#E5DED2] bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-[#E5DED2] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <Activity className="h-4 w-4 text-[#B79A6B]" />
            <h2 className="text-base font-semibold text-[#0D1F38]">Recent Activity</h2>
          </div>
          <span className="text-xs text-[#777168]">{activeSite.key}</span>
        </div>

        {loading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="h-10 animate-pulse rounded-lg bg-[#FAF8F3]" />
            ))}
          </div>
        ) : activity.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-[#0D1F38]">No activity recorded yet</p>
            <p className="mt-1 text-xs text-[#777168]">
              Administrative changes for {activeSite.name} will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E5DED2] bg-[#FAF8F3] text-xs uppercase tracking-wider text-[#777168]">
                  <th className="px-6 py-3 font-semibold">Action</th>
                  <th className="px-6 py-3 font-semibold">Entity</th>
                  <th className="px-6 py-3 font-semibold">Actor</th>
                  <th className="px-6 py-3 font-semibold">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5DED2]">
                {activity.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAF8F3]/60">
                    <td className="px-6 py-3.5 font-medium text-[#0D1F38]">
                      <span className="inline-block rounded-md bg-[#B79A6B]/15 px-2 py-0.5 text-xs font-semibold text-[#8A6E42]">
                        {item.action}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-[#555049]">
                      {item.entityType}
                      {item.entityId ? ` (${item.entityId.slice(0, 8)}…)` : ''}
                    </td>
                    <td className="px-6 py-3.5 text-[#555049]">
                      {item.actor ? item.actor.fullName : 'System'}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-[#777168]">
                      {new Date(item.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
