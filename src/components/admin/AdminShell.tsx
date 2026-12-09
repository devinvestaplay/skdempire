'use client';

import {
  Building2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Globe,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Search,
  Settings,
  UserCircle2,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { useAdmin } from './AdminContext';

const NAV_ITEMS = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/projects', label: 'Projects', icon: Building2 },
  { href: '/admin/pages', label: 'Pages', icon: FileText },
  { href: '/admin/media', label: 'Media Library', icon: ImageIcon },
  { href: '/admin/enquiries', label: 'Enquiries', icon: Inbox },
  { href: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { href: '/admin/seo', label: 'SEO', icon: Search },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
] as const;

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { admin, sites, activeSite, setActiveSiteKey } = useAdmin();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch('/api/admin/auth/logout', { method: 'POST' });
    } finally {
      router.replace('/admin/login');
      router.refresh();
    }
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#0D1F38] text-[#FAF8F3]">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
        <Link
          href="/admin/dashboard"
          className="flex items-center gap-2.5 overflow-hidden"
          onClick={() => setMobileOpen(false)}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#B79A6B]/20 text-sm font-semibold text-[#D6BC8E] ring-1 ring-[#B79A6B]/40">
            SKD
          </span>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold tracking-wide text-white">
                SKD CMS
              </p>
              <p className="truncate text-[11px] text-[#B5AFA5]">
                Enterprise Console
              </p>
            </div>
          )}
        </Link>
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="hidden rounded-lg p-1.5 text-[#B5AFA5] transition hover:bg-white/10 hover:text-white lg:inline-flex"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-[#B5AFA5] transition hover:bg-white/10 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Admin navigation">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? item.label : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-[#B79A6B]/20 text-[#E5CFA6] ring-1 ring-[#B79A6B]/40'
                  : 'text-[#C8C3B8] hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-3">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#C8C3B8] transition hover:bg-white/5 hover:text-white disabled:opacity-60"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>{loggingOut ? 'Signing out...' : 'Sign out'}</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF8F3] text-[#1E242B]">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 transition-all duration-200 lg:block ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#0D1F38]/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E5DED2] bg-white/95 px-4 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-lg p-2 text-[#0D1F38] transition hover:bg-[#F1ECE3] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-[#B79A6B]" />
              <label htmlFor="admin-site-switcher" className="sr-only">
                Active Website
              </label>
              <select
                id="admin-site-switcher"
                aria-label="Active Website"
                value={activeSite?.key ?? ''}
                onChange={(e) => setActiveSiteKey(e.target.value)}
                disabled={sites.length === 0}
                className="rounded-lg border border-[#E5DED2] bg-[#FAF8F3] px-3 py-1.5 text-sm font-medium text-[#0D1F38] transition focus:border-[#B79A6B] focus:outline-none"
              >
                {sites.length === 0 ? (
                  <option value="">No authorized sites</option>
                ) : (
                  sites.map((site) => (
                    <option key={site.siteId} value={site.key}>
                      {site.name} ({site.key})
                    </option>
                  ))
                )}
              </select>
            </div>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-expanded={profileOpen}
              className="flex items-center gap-2.5 rounded-xl border border-[#E5DED2] bg-[#FAF8F3] px-3 py-1.5 text-left transition hover:border-[#B79A6B]"
            >
              <UserCircle2 className="h-5 w-5 text-[#0D1F38]" />
              <div className="hidden sm:block">
                <p className="text-xs font-semibold text-[#0D1F38]">{admin.fullName}</p>
                <p className="text-[11px] text-[#777168]">{admin.role}</p>
              </div>
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-2 w-60 rounded-xl border border-[#E5DED2] bg-white p-2 shadow-lg">
                <div className="border-b border-[#E5DED2] px-3 py-2">
                  <p className="truncate text-sm font-semibold text-[#0D1F38]">
                    {admin.fullName}
                  </p>
                  <p className="truncate text-xs text-[#777168]">{admin.email}</p>
                  <span className="mt-1 inline-block rounded-full bg-[#B79A6B]/15 px-2 py-0.5 text-[10px] font-semibold text-[#8A6E42]">
                    {admin.role}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-[#8B2635] transition hover:bg-[#FAF8F3]"
                >
                  <LogOut className="h-4 w-4" />
                  <span>{loggingOut ? 'Signing out...' : 'Sign out'}</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
