'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';
import { useMemo } from 'react';
import { brand } from '@/config/brand';

const NAV_ITEMS = [
  { href: '/dashboard', icon: 'dashboard', label: 'Dashboard', roles: ['VIEWER', 'INPUT', 'QC', 'ADMIN'] },
  { href: '/laporan', icon: 'analytics', label: 'Laporan', roles: ['VIEWER', 'INPUT', 'QC', 'ADMIN'] },
  { href: '/informasi-asset', icon: 'info', label: 'Hasil Pengujian', roles: ['VIEWER', 'INPUT', 'QC', 'ADMIN'] },
  { href: '/input', icon: 'edit_document', label: 'Input Data', roles: ['INPUT'] },
  { href: '/riwayat', icon: 'assignment', label: 'Riwayat Uji', roles: ['INPUT', 'QC', 'ADMIN'] },
  { href: '/validasi', icon: 'rule', label: 'Validasi Data', roles: ['QC'] },
  { href: '/master-data/ubp-asset', icon: 'domain', label: 'Master UBP & Aset', roles: ['ADMIN'] },
  { href: '/master-data/pengujian', icon: 'fact_check', label: 'Master Jenis Pengujian', roles: ['ADMIN'] },
  { href: '/master-data/users', icon: 'group', label: 'Kelola Pengguna', roles: ['ADMIN'] },
  { href: '/log', icon: 'history', label: 'Log Audit', roles: ['ADMIN'] },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();

  const userRole = (session?.user as { role?: string })?.role || 'VIEWER';
  const userName = session?.user?.name || 'User';
  const userInitials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const filteredNavItems = NAV_ITEMS.filter((item) =>
    item.roles.includes(userRole)
  );

  const isAllowed = useMemo(() => {
    if (pathname.startsWith('/master-data')) {
      return userRole === 'ADMIN';
    }
    if (pathname.startsWith('/log')) {
      return userRole === 'ADMIN';
    }
    if (pathname.startsWith('/validasi')) {
      return userRole === 'QC';
    }
    if (pathname.startsWith('/input')) {
      return userRole === 'INPUT';
    }
    if (pathname.startsWith('/riwayat')) {
      return userRole !== 'VIEWER';
    }
    return true;
  }, [pathname, userRole]);

  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      {/* ===== Side Navigation Bar ===== */}
      <aside className="h-screen w-64 fixed left-0 top-0 bg-white border-r border-slate-200 flex flex-col py-6 z-50">
        {/* Logo / Brand Lockup (Clean, direct, anti-slop) */}
        <div className="px-6 mb-7 flex items-center gap-3">
          <img
            src={brand.clientLogoPath || brand.logoPath}
            alt={brand.clientName || brand.vendorName}
            className="h-10 w-auto max-w-[130px] object-contain shrink-0"
          />
          <div className="flex flex-col min-w-0">
            <span className="text-base font-extrabold tracking-tight text-slate-900 leading-none">
              {brand.productName}
            </span>
            <span className="text-[11px] text-slate-500 font-medium mt-1 truncate">
              {brand.clientName ? `for ${brand.clientName}` : brand.vendorName}
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 overflow-y-auto">
          {filteredNavItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== '/dashboard' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-150 ${
                  isActive
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 font-medium'
                }`}
              >
                <span
                  className="material-symbols-outlined text-xl"
                  style={
                    isActive
                      ? { fontVariationSettings: "'FILL' 1" }
                      : undefined
                  }
                >
                  {item.icon}
                </span>
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Profile */}
        <div className="px-4 pt-4 border-t border-slate-200 mt-auto space-y-2">
          <div className="flex items-center gap-3 px-2 py-1.5">
            <div className="h-9 w-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">
              {userInitials}
            </div>
            <div className="overflow-hidden flex-1 min-w-0">
              <p className="text-xs font-bold text-slate-900 truncate">
                {userName}
              </p>
              <p className="text-[11px] text-slate-500 font-medium truncate">
                {userRole === 'QC' ? 'Validator' : userRole === 'INPUT' ? 'Inputter' : userRole === 'ADMIN' ? 'Admin' : 'Viewer'}
              </p>
            </div>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/login' })}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">logout</span>
            Keluar
          </button>
        </div>
      </aside>

      {/* ===== Main Content Area ===== */}
      <div className="ml-64 flex-1 flex flex-col min-h-screen min-w-0 bg-slate-50/60">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 flex justify-between items-center px-6 z-40">
          <div className="flex items-center gap-8">
            <h2 className="text-xl font-bold text-slate-900 truncate max-w-[300px]">
              {getPageTitle(pathname)}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            {userRole === 'INPUT' && pathname !== '/input' && pathname !== '/laporan' && (
              <Link
                href="/input"
                className="bg-primary hover:bg-[#0A3669] text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-xs transition-colors"
              >
                <span className="material-symbols-outlined text-lg">add</span>
                Input Baru
              </Link>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 w-full max-w-[1440px] mx-auto min-w-0">
          {isAllowed ? (
            children
          ) : (
            <div className="flex items-center justify-center min-h-[50vh]">
              <div className="bg-white rounded-2xl border border-slate-200 p-10 shadow-xs text-center flex flex-col items-center justify-center max-w-sm">
                <div className="h-16 w-16 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mb-4">
                  <span className="material-symbols-outlined text-3xl select-none">gavel</span>
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-2">Akses Terbatas</h3>
                <p className="text-xs text-slate-500 mb-6 leading-relaxed">
                  Peran Anda ({userRole === 'QC' ? 'Validator' : userRole === 'INPUT' ? 'Inputter' : userRole === 'ADMIN' ? 'Admin' : 'Viewer'}) tidak memiliki izin untuk mengakses halaman ini.
                </p>
                <Link href="/dashboard" className="px-5 py-2.5 bg-primary text-white rounded-xl text-xs font-semibold shadow-xs hover:bg-[#0A3669] transition-all">
                  Kembali ke Dashboard
                </Link>
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="py-4 px-6 border-t border-slate-200 text-xs text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-2 mt-auto bg-white">
          <span>&copy; {new Date().getFullYear()} {brand.vendorName}. All rights reserved.</span>
          {brand.clientName && brand.poweredBy && (
            <span className="text-[11px] text-slate-400 font-medium">Powered by {brand.vendorName}</span>
          )}
        </footer>
      </div>
    </div>
  );
}

function getPageTitle(pathname: string): string {
  if (pathname.startsWith('/dashboard')) return 'Dashboard Monitoring';
  if (pathname.startsWith('/informasi-asset')) return 'Informasi Aset';
  if (pathname.startsWith('/input')) return 'Input Data';
  if (pathname.startsWith('/riwayat')) return 'Riwayat Uji';
  if (pathname.startsWith('/validasi')) return 'Validasi Data';
  if (pathname.startsWith('/master-data')) return 'Master Data';
  if (pathname.startsWith('/unit/')) return 'Detail Asset';
  if (pathname.startsWith('/laporan')) return 'Laporan';
  return 'Assessment Trafo';
}
