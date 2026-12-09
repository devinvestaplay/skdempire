'use client';

import {
  AlertCircle,
  Building,
  CheckCircle2,
  Cookie,
  Globe,
  KeyRound,
  Mail,
  Save,
  Share2,
  Shield,
  SlidersHorizontal,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import type {
  AdminRole,
  AdminUserSummary,
  SiteAccessRole,
  SiteSettingsBundle,
} from '@/lib/admin/types';
import { useAdmin } from './AdminContext';

type SettingsTab =
  | 'company'
  | 'contact'
  | 'social'
  | 'cookies'
  | 'security'
  | 'preferences';

const TABS: Array<{ id: SettingsTab; label: string; icon: typeof Building }> = [
  { id: 'company', label: 'Company Information', icon: Building },
  { id: 'contact', label: 'Contact & Enquiry', icon: Mail },
  { id: 'social', label: 'Social Media', icon: Share2 },
  { id: 'cookies', label: 'Cookies & Analytics', icon: Cookie },
  { id: 'security', label: 'Admin & Security', icon: Shield },
  { id: 'preferences', label: 'Website Preferences', icon: SlidersHorizontal },
];

export function SettingsManager() {
  const { admin, activeSite } = useAdmin();
  const isEmpireActive = activeSite?.key === 'skd-empire';
  const canEdit =
    admin.role === 'SUPER_ADMIN' || activeSite?.role === 'ADMIN';

  const [tab, setTab] = useState<SettingsTab>('company');
  const [settings, setSettings] = useState<SiteSettingsBundle | null>(null);
  const [users, setUsers] = useState<AdminUserSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    if (!isEmpireActive) return;
    let cancelled = false;

    const requests: [Promise<Response>, Promise<Response> | null] = [
      fetch('/api/admin/settings'),
      canEdit ? fetch('/api/admin/users') : null,
    ];

    Promise.all(requests)
      .then(async ([settingsRes, usersRes]) => {
        if (!settingsRes.ok) {
          const errBody = (await settingsRes.json().catch(() => ({}))) as {
            message?: string;
          };
          throw new Error(errBody.message || 'Failed to load settings.');
        }
        const settingsJson = (await settingsRes.json()) as {
          settings: SiteSettingsBundle;
        };
        const usersJson =
          usersRes && usersRes.ok
            ? ((await usersRes.json()) as { users: AdminUserSummary[] })
            : { users: [] };
        return { settingsJson, usersJson };
      })
      .then(({ settingsJson, usersJson }) => {
        if (cancelled) return;
        setSettings(settingsJson.settings);
        setUsers(usersJson.users ?? []);
        setDirty(false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : 'Unable to load settings.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isEmpireActive, canEdit]);

  function handleTabChange(nextTab: SettingsTab) {
    if (nextTab === tab) return;
    if (dirty && typeof window !== 'undefined') {
      const proceed = window.confirm(
        'You have unsaved changes in this tab. Switch tabs anyway?',
      );
      if (!proceed) return;
    }
    setDirty(false);
    setError(null);
    setNotice(null);
    setTab(nextTab);
  }

  async function saveGroup(
    group: keyof SiteSettingsBundle,
    payload: unknown,
  ) {
    if (!canEdit) return;
    setError(null);
    setNotice(null);
    setSaving(true);

    try {
      const res = await fetch(`/api/admin/settings/${group}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as {
          message?: string | string[];
        };
        const msg = Array.isArray(errBody.message)
          ? errBody.message.join(', ')
          : errBody.message;
        throw new Error(msg || 'Failed to save settings.');
      }
      const updated = (await res.json()) as { data: SiteSettingsBundle[typeof group] };
      setSettings((prev) =>
        prev ? { ...prev, [group]: updated.data } : prev,
      );
      setDirty(false);
      setNotice('Settings saved and public cache revalidated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (newPassword.length < 12) {
      setError('New password must be at least 12 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/admin/users/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(errBody.message || 'Failed to change password.');
      }
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setNotice('Password updated and other active sessions revoked.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password change failed.');
    } finally {
      setSaving(false);
    }
  }

  async function handleUserUpdate(
    userId: string,
    payload: { role?: AdminRole; siteRole?: SiteAccessRole | null; isActive?: boolean },
  ) {
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(userId)}/access`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(errBody.message || 'Failed to update admin access.');
      }
      const listRes = await fetch('/api/admin/users');
      if (listRes.ok) {
        const listJson = (await listRes.json()) as { users: AdminUserSummary[] };
        setUsers(listJson.users ?? []);
      }
      setNotice('Admin user access updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update admin access.');
    }
  }

  async function handleRevokeSessions(userId: string) {
    setError(null);
    setNotice(null);
    try {
      const res = await fetch(
        `/api/admin/users/${encodeURIComponent(userId)}/revoke-sessions`,
        { method: 'POST' },
      );
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { message?: string };
        throw new Error(errBody.message || 'Failed to revoke sessions.');
      }
      const listRes = await fetch('/api/admin/users');
      if (listRes.ok) {
        const listJson = (await listRes.json()) as { users: AdminUserSummary[] };
        setUsers(listJson.users ?? []);
      }
      setNotice('Active refresh sessions revoked.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to revoke sessions.');
    }
  }

  if (!isEmpireActive) {
    return (
      <div className="rounded-2xl border border-[#E5DED2] bg-white p-8 text-center shadow-xs">
        <p className="text-base font-semibold text-[#0D1F38]">
          SKD Empire Scope Required
        </p>
        <p className="mt-1.5 text-sm text-[#777168]">
          Settings Management is scoped exclusively to SKD Empire (skd-empire).
        </p>
      </div>
    );
  }

  if (loading || !settings) {
    return (
      <div className="space-y-4">
        <div className="h-10 w-64 animate-pulse rounded-xl bg-white" />
        <div className="h-96 animate-pulse rounded-2xl border border-[#E5DED2] bg-white" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-[#B79A6B]">
            SKD Empire Configuration
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0D1F38]">
            Settings Management
          </h1>
        </div>
        {dirty && (
          <span className="rounded-full bg-[#B79A6B]/20 px-3 py-1 text-xs font-semibold text-[#8A6E42]">
            Unsaved changes
          </span>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#E5DED2] pb-3">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => handleTabChange(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
                tab === t.id
                  ? 'bg-[#0D1F38] text-[#FAF8F3]'
                  : 'bg-white text-[#555049] hover:bg-[#F1ECE3]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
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

      {/* 1. Company Information */}
      {tab === 'company' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void saveGroup('company', settings.company);
          }}
          className="space-y-5 rounded-2xl border border-[#E5DED2] bg-white p-6 shadow-xs"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {(
              [
                { key: 'companyName', label: 'Company Name', type: 'text' },
                { key: 'businessEmail', label: 'Business Email', type: 'email' },
                { key: 'salesPhone', label: 'Sales Phone', type: 'text' },
                { key: 'secondaryPhone', label: 'Secondary Phone', type: 'text' },
                { key: 'officeHours', label: 'Office Hours', type: 'text' },
                { key: 'googleMapsUrl', label: 'Google Maps URL', type: 'url' },
              ] as const
            ).map((field) => (
              <div key={field.key}>
                <label
                  htmlFor={`company-${field.key}`}
                  className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
                >
                  {field.label}
                </label>
                <input
                  id={`company-${field.key}`}
                  type={field.type}
                  disabled={!canEdit}
                  value={settings.company[field.key]}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDirty(true);
                    setSettings((prev) =>
                      prev
                        ? { ...prev, company: { ...prev.company, [field.key]: val } }
                        : prev,
                    );
                  }}
                  className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="company-registeredAddress"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Registered Address
              </label>
              <textarea
                id="company-registeredAddress"
                rows={3}
                disabled={!canEdit}
                value={settings.company.registeredAddress}
                onChange={(e) => {
                  const val = e.target.value;
                  setDirty(true);
                  setSettings((prev) =>
                    prev
                      ? { ...prev, company: { ...prev.company, registeredAddress: val } }
                      : prev,
                  );
                }}
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
              />
            </div>
            <div>
              <label
                htmlFor="company-officeAddress"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Office Address
              </label>
              <textarea
                id="company-officeAddress"
                rows={3}
                disabled={!canEdit}
                value={settings.company.officeAddress}
                onChange={(e) => {
                  const val = e.target.value;
                  setDirty(true);
                  setSettings((prev) =>
                    prev
                      ? { ...prev, company: { ...prev.company, officeAddress: val } }
                      : prev,
                  );
                }}
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
              />
            </div>
          </div>

          {canEdit && (
            <div className="flex justify-end border-t border-[#E5DED2] pt-4">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D1F38] px-5 py-2.5 text-sm font-semibold text-[#FAF8F3] hover:bg-[#163156] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Company Information'}</span>
              </button>
            </div>
          )}
        </form>
      )}

      {/* 2. Contact & Enquiry */}
      {tab === 'contact' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void saveGroup('contact', settings.contact);
          }}
          className="space-y-5 rounded-2xl border border-[#E5DED2] bg-white p-6 shadow-xs"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-defaultSalesEmail"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Default Sales Email
              </label>
              <input
                id="contact-defaultSalesEmail"
                type="email"
                disabled={!canEdit}
                value={settings.contact.defaultSalesEmail}
                onChange={(e) => {
                  const val = e.target.value;
                  setDirty(true);
                  setSettings((prev) =>
                    prev
                      ? { ...prev, contact: { ...prev.contact, defaultSalesEmail: val } }
                      : prev,
                  );
                }}
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
              />
            </div>

            <div>
              <label
                htmlFor="contact-whatsappNumber"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                WhatsApp Contact Number
              </label>
              <input
                id="contact-whatsappNumber"
                type="text"
                disabled={!canEdit}
                placeholder="+919876543210"
                value={settings.contact.whatsappNumber}
                onChange={(e) => {
                  const val = e.target.value;
                  setDirty(true);
                  setSettings((prev) =>
                    prev
                      ? { ...prev, contact: { ...prev.contact, whatsappNumber: val } }
                      : prev,
                  );
                }}
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
              />
            </div>

            <div>
              <label
                htmlFor="contact-defaultEnquirySubject"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Default Enquiry Subject
              </label>
              <input
                id="contact-defaultEnquirySubject"
                type="text"
                disabled={!canEdit}
                value={settings.contact.defaultEnquirySubject}
                onChange={(e) => {
                  const val = e.target.value;
                  setDirty(true);
                  setSettings((prev) =>
                    prev
                      ? {
                          ...prev,
                          contact: { ...prev.contact, defaultEnquirySubject: val },
                        }
                      : prev,
                  );
                }}
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
              />
            </div>

            <div>
              <label
                htmlFor="contact-defaultLeadAssignee"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Default Lead Assignment
              </label>
              <input
                id="contact-defaultLeadAssignee"
                type="text"
                disabled={!canEdit}
                value={settings.contact.defaultLeadAssignee}
                onChange={(e) => {
                  const val = e.target.value;
                  setDirty(true);
                  setSettings((prev) =>
                    prev
                      ? {
                          ...prev,
                          contact: { ...prev.contact, defaultLeadAssignee: val },
                        }
                      : prev,
                  );
                }}
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-recipients"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
            >
              Enquiry Notification Recipients (comma-separated emails)
            </label>
            <input
              id="contact-recipients"
              type="text"
              disabled={!canEdit}
              value={settings.contact.enquiryNotificationRecipients.join(', ')}
              onChange={(e) => {
                const list = e.target.value
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean);
                setDirty(true);
                setSettings((prev) =>
                  prev
                    ? {
                        ...prev,
                        contact: {
                          ...prev.contact,
                          enquiryNotificationRecipients: list,
                        },
                      }
                    : prev,
                );
              }}
              className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
            />
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2 text-sm text-[#0D1F38]">
              <input
                type="checkbox"
                disabled={!canEdit}
                checked={settings.contact.notificationsEnabled}
                onChange={(e) => {
                  setDirty(true);
                  setSettings((prev) =>
                    prev
                      ? {
                          ...prev,
                          contact: {
                            ...prev.contact,
                            notificationsEnabled: e.target.checked,
                          },
                        }
                      : prev,
                  );
                }}
              />
              <span>Notifications Enabled</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-[#0D1F38]">
              <input
                type="checkbox"
                disabled={!canEdit}
                checked={settings.contact.autoResponseEnabled}
                onChange={(e) => {
                  setDirty(true);
                  setSettings((prev) =>
                    prev
                      ? {
                          ...prev,
                          contact: {
                            ...prev.contact,
                            autoResponseEnabled: e.target.checked,
                          },
                        }
                      : prev,
                  );
                }}
              />
              <span>Auto-response Enabled (requires configured mail transport)</span>
            </label>
          </div>

          {canEdit && (
            <div className="flex justify-end border-t border-[#E5DED2] pt-4">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D1F38] px-5 py-2.5 text-sm font-semibold text-[#FAF8F3] hover:bg-[#163156] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Contact & Enquiry'}</span>
              </button>
            </div>
          )}
        </form>
      )}

      {/* 3. Social Media */}
      {tab === 'social' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void saveGroup('social', settings.social);
          }}
          className="space-y-4 rounded-2xl border border-[#E5DED2] bg-white p-6 shadow-xs"
        >
          {(
            [
              { key: 'facebookUrl', label: 'Facebook URL' },
              { key: 'instagramUrl', label: 'Instagram URL' },
              { key: 'linkedinUrl', label: 'LinkedIn URL' },
              { key: 'youtubeUrl', label: 'YouTube URL' },
              { key: 'twitterUrl', label: 'X / Twitter URL' },
            ] as const
          ).map((field) => (
            <div key={field.key}>
              <label
                htmlFor={`social-${field.key}`}
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                {field.label}
              </label>
              <div className="relative">
                <Globe className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777168]" />
                <input
                  id={`social-${field.key}`}
                  type="url"
                  disabled={!canEdit}
                  placeholder="https://..."
                  value={settings.social[field.key]}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDirty(true);
                    setSettings((prev) =>
                      prev
                        ? { ...prev, social: { ...prev.social, [field.key]: val } }
                        : prev,
                    );
                  }}
                  className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] py-2.5 pl-10 pr-3.5 text-sm text-[#0D1F38]"
                />
              </div>
            </div>
          ))}

          {canEdit && (
            <div className="flex justify-end border-t border-[#E5DED2] pt-4">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D1F38] px-5 py-2.5 text-sm font-semibold text-[#FAF8F3] hover:bg-[#163156] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Social Media'}</span>
              </button>
            </div>
          )}
        </form>
      )}

      {/* 4. Cookies & Analytics */}
      {tab === 'cookies' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void saveGroup('cookies', settings.cookies);
          }}
          className="space-y-5 rounded-2xl border border-[#E5DED2] bg-white p-6 shadow-xs"
        >
          <p className="rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-4 py-3 text-xs text-[#555049]">
            Analytics and marketing tags only execute after the visitor explicitly grants consent via the cookie banner. Admin authentication cookies remain strictly essential and independent.
          </p>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cookies-gaMeasurementId"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Google Analytics Measurement ID
              </label>
              <input
                id="cookies-gaMeasurementId"
                type="text"
                disabled={!canEdit}
                placeholder="G-XXXXXXXXXX"
                value={settings.cookies.gaMeasurementId}
                onChange={(e) => {
                  const val = e.target.value;
                  setDirty(true);
                  setSettings((prev) =>
                    prev
                      ? { ...prev, cookies: { ...prev.cookies, gaMeasurementId: val } }
                      : prev,
                  );
                }}
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
              />
            </div>

            <div>
              <label
                htmlFor="cookies-googleAdsId"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Google Ads Conversion ID
              </label>
              <input
                id="cookies-googleAdsId"
                type="text"
                disabled={!canEdit}
                placeholder="AW-XXXXXXXXXX"
                value={settings.cookies.googleAdsId}
                onChange={(e) => {
                  const val = e.target.value;
                  setDirty(true);
                  setSettings((prev) =>
                    prev
                      ? { ...prev, cookies: { ...prev.cookies, googleAdsId: val } }
                      : prev,
                  );
                }}
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
              />
            </div>

            <div>
              <label
                htmlFor="cookies-label"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Google Ads Conversion Label (Optional)
              </label>
              <input
                id="cookies-label"
                type="text"
                disabled={!canEdit}
                value={settings.cookies.googleAdsConversionLabel}
                onChange={(e) => {
                  const val = e.target.value;
                  setDirty(true);
                  setSettings((prev) =>
                    prev
                      ? {
                          ...prev,
                          cookies: {
                            ...prev.cookies,
                            googleAdsConversionLabel: val,
                          },
                        }
                      : prev,
                  );
                }}
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
              />
            </div>

            <div>
              <label
                htmlFor="cookies-policyUrl"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Cookie Policy URL
              </label>
              <input
                id="cookies-policyUrl"
                type="text"
                disabled={!canEdit}
                value={settings.cookies.cookiePolicyUrl}
                onChange={(e) => {
                  const val = e.target.value;
                  setDirty(true);
                  setSettings((prev) =>
                    prev
                      ? { ...prev, cookies: { ...prev.cookies, cookiePolicyUrl: val } }
                      : prev,
                  );
                }}
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="cookies-text"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
            >
              Cookie Consent Text
            </label>
            <textarea
              id="cookies-text"
              rows={3}
              disabled={!canEdit}
              value={settings.cookies.cookieConsentText}
              onChange={(e) => {
                const val = e.target.value;
                setDirty(true);
                setSettings((prev) =>
                  prev
                    ? { ...prev, cookies: { ...prev.cookies, cookieConsentText: val } }
                    : prev,
                );
              }}
              className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
            />
          </div>

          <div className="flex flex-wrap gap-6">
            <label className="inline-flex items-center gap-2 text-sm text-[#0D1F38]">
              <input
                type="checkbox"
                disabled={!canEdit}
                checked={settings.cookies.analyticsEnabled}
                onChange={(e) => {
                  setDirty(true);
                  setSettings((prev) =>
                    prev
                      ? {
                          ...prev,
                          cookies: {
                            ...prev.cookies,
                            analyticsEnabled: e.target.checked,
                          },
                        }
                      : prev,
                  );
                }}
              />
              <span>Analytics Enabled</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-[#0D1F38]">
              <input
                type="checkbox"
                disabled={!canEdit}
                checked={settings.cookies.marketingEnabled}
                onChange={(e) => {
                  setDirty(true);
                  setSettings((prev) =>
                    prev
                      ? {
                          ...prev,
                          cookies: {
                            ...prev.cookies,
                            marketingEnabled: e.target.checked,
                          },
                        }
                      : prev,
                  );
                }}
              />
              <span>Marketing Tracking Enabled</span>
            </label>
          </div>

          {canEdit && (
            <div className="flex justify-end border-t border-[#E5DED2] pt-4">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D1F38] px-5 py-2.5 text-sm font-semibold text-[#FAF8F3] hover:bg-[#163156] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Cookies & Analytics'}</span>
              </button>
            </div>
          )}
        </form>
      )}

      {/* 5. Admin & Security */}
      {tab === 'security' && (
        <div className="space-y-6">
          {canEdit && (
            <section className="overflow-hidden rounded-2xl border border-[#E5DED2] bg-white shadow-xs">
              <div className="border-b border-[#E5DED2] px-6 py-4">
                <h2 className="text-base font-semibold text-[#0D1F38]">
                  Authorized Admin Users ({users.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E5DED2] bg-[#FAF8F3] text-xs uppercase tracking-wider text-[#777168]">
                      <th className="px-5 py-3 font-semibold">User</th>
                      <th className="px-5 py-3 font-semibold">Global Role</th>
                      <th className="px-5 py-3 font-semibold">SKD Empire Access</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                      <th className="px-5 py-3 font-semibold">Sessions</th>
                      <th className="px-5 py-3 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5DED2]">
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td className="px-5 py-3">
                          <div className="font-semibold text-[#0D1F38]">{u.fullName}</div>
                          <div className="text-xs text-[#777168]">{u.email}</div>
                        </td>
                        <td className="px-5 py-3">
                          <select
                            aria-label={`Global role for ${u.email}`}
                            value={u.role}
                            disabled={admin.role !== 'SUPER_ADMIN' && u.role === 'SUPER_ADMIN'}
                            onChange={(e) =>
                              void handleUserUpdate(u.id, {
                                role: e.target.value as AdminRole,
                              })
                            }
                            className="rounded-lg border border-[#E5DED2] bg-[#FAF8F3] px-2.5 py-1 text-xs"
                          >
                            <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                            <option value="ADMIN">ADMIN</option>
                            <option value="EDITOR">EDITOR</option>
                            <option value="VIEWER">VIEWER</option>
                          </select>
                        </td>
                        <td className="px-5 py-3">
                          {u.role === 'SUPER_ADMIN' ? (
                            <span className="text-xs font-medium text-[#1F6B4E]">
                              Full Access
                            </span>
                          ) : (
                            <select
                              aria-label={`Site access for ${u.email}`}
                              value={u.siteRole ?? ''}
                              onChange={(e) =>
                                void handleUserUpdate(u.id, {
                                  siteRole: (e.target.value || null) as SiteAccessRole | null,
                                })
                              }
                              className="rounded-lg border border-[#E5DED2] bg-[#FAF8F3] px-2.5 py-1 text-xs"
                            >
                              <option value="">None</option>
                              <option value="ADMIN">ADMIN</option>
                              <option value="EDITOR">EDITOR</option>
                              <option value="VIEWER">VIEWER</option>
                            </select>
                          )}
                        </td>
                        <td className="px-5 py-3">
                          <button
                            type="button"
                            onClick={() =>
                              void handleUserUpdate(u.id, { isActive: !u.isActive })
                            }
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              u.isActive
                                ? 'bg-[#1F6B4E]/15 text-[#1F6B4E]'
                                : 'bg-[#8B2635]/15 text-[#8B2635]'
                            }`}
                          >
                            {u.isActive ? 'Active' : 'Disabled'}
                          </button>
                        </td>
                        <td className="px-5 py-3 text-xs text-[#555049]">
                          {u.activeSessions}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => void handleRevokeSessions(u.id)}
                            className="rounded-lg border border-[#E5DED2] px-2.5 py-1 text-xs font-medium text-[#0D1F38] hover:border-[#B79A6B]"
                          >
                            Revoke Sessions
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Change Own Password */}
          <form
            onSubmit={handlePasswordSubmit}
            className="space-y-4 rounded-2xl border border-[#E5DED2] bg-white p-6 shadow-xs"
          >
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[#B79A6B]" />
              <h2 className="text-base font-semibold text-[#0D1F38]">
                Change Your Password
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="sec-current-password"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
                >
                  Current Password
                </label>
                <input
                  id="sec-current-password"
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2 text-sm text-[#0D1F38]"
                />
              </div>
              <div>
                <label
                  htmlFor="sec-new-password"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
                >
                  New Password (min 12)
                </label>
                <input
                  id="sec-new-password"
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2 text-sm text-[#0D1F38]"
                />
              </div>
              <div>
                <label
                  htmlFor="sec-confirm-password"
                  className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
                >
                  Confirm New Password
                </label>
                <input
                  id="sec-confirm-password"
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2 text-sm text-[#0D1F38]"
                />
              </div>
            </div>

            <div className="flex justify-end border-t border-[#E5DED2] pt-4">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D1F38] px-5 py-2.5 text-sm font-semibold text-[#FAF8F3] hover:bg-[#163156] disabled:opacity-60"
              >
                <KeyRound className="h-4 w-4" />
                <span>{saving ? 'Updating...' : 'Update Password'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 6. Website Preferences */}
      {tab === 'preferences' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void saveGroup('preferences', settings.preferences);
          }}
          className="space-y-5 rounded-2xl border border-[#E5DED2] bg-white p-6 shadow-xs"
        >
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="pref-defaultContactEmail"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Default Contact Email
              </label>
              <input
                id="pref-defaultContactEmail"
                type="email"
                disabled={!canEdit}
                value={settings.preferences.defaultContactEmail}
                onChange={(e) => {
                  const val = e.target.value;
                  setDirty(true);
                  setSettings((prev) =>
                    prev
                      ? {
                          ...prev,
                          preferences: {
                            ...prev.preferences,
                            defaultContactEmail: val,
                          },
                        }
                      : prev,
                  );
                }}
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
              />
            </div>

            <div>
              <label
                htmlFor="pref-announcementText"
                className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
              >
                Optional Announcement Text
              </label>
              <input
                id="pref-announcementText"
                type="text"
                disabled={!canEdit}
                value={settings.preferences.announcementText}
                onChange={(e) => {
                  const val = e.target.value;
                  setDirty(true);
                  setSettings((prev) =>
                    prev
                      ? {
                          ...prev,
                          preferences: {
                            ...prev.preferences,
                            announcementText: val,
                          },
                        }
                      : prev,
                  );
                }}
                className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="pref-defaultBusinessTagline"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
            >
              Default Business Tagline
            </label>
            <input
              id="pref-defaultBusinessTagline"
              type="text"
              disabled={!canEdit}
              value={settings.preferences.defaultBusinessTagline}
              onChange={(e) => {
                const val = e.target.value;
                setDirty(true);
                setSettings((prev) =>
                  prev
                    ? {
                        ...prev,
                        preferences: {
                          ...prev.preferences,
                          defaultBusinessTagline: val,
                        },
                      }
                    : prev,
                );
              }}
              className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
            />
          </div>

          <div>
            <label
              htmlFor="pref-maintenanceNotice"
              className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#555049]"
            >
              Maintenance Notice Content
            </label>
            <textarea
              id="pref-maintenanceNotice"
              rows={3}
              disabled={!canEdit}
              value={settings.preferences.maintenanceNotice}
              onChange={(e) => {
                const val = e.target.value;
                setDirty(true);
                setSettings((prev) =>
                  prev
                    ? {
                        ...prev,
                        preferences: {
                          ...prev.preferences,
                          maintenanceNotice: val,
                        },
                      }
                    : prev,
                );
              }}
              className="w-full rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3.5 py-2.5 text-sm text-[#0D1F38]"
            />
          </div>

          {canEdit && (
            <div className="flex justify-end border-t border-[#E5DED2] pt-4">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D1F38] px-5 py-2.5 text-sm font-semibold text-[#FAF8F3] hover:bg-[#163156] disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Preferences'}</span>
              </button>
            </div>
          )}
        </form>
      )}
    </div>
  );
}
