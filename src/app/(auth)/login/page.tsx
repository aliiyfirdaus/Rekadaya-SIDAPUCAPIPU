'use client';

import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, Suspense } from 'react';
import { brand } from '@/config/brand';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError(result.error);
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Left Panel — Branding (Solid Rekadaya Navy, Anti-Slop) */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0B2447] relative overflow-hidden flex-col justify-between p-12 lg:p-16 text-white">
        {/* Subtle geometric pattern accent */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px]" />

        {/* Brand Lockup Header */}
        <div className="relative z-10 flex items-center gap-4">
          <img
            src="/brand/logo-white.svg"
            alt={brand.vendorName}
            className="h-24 lg:h-28 w-auto object-contain"
          />
          {brand.clientName && (
            <div className="border-l-2 border-white/20 pl-4 py-2 text-sm font-semibold text-white/90">
              {brand.clientName}
            </div>
          )}
        </div>

        {/* Hero Narrative */}
        <div className="relative z-10 my-auto py-12 max-w-lg">
          <h1 className="text-5xl lg:text-6xl font-black text-white leading-none tracking-tight">
            {brand.productName}
          </h1>
          <h2 className="text-xl font-bold text-[#EBA228] leading-snug mt-4">
            {brand.productTagline}
          </h2>
          <p className="text-slate-300 text-sm lg:text-base mt-5 leading-relaxed font-normal">
            Platform komprehensif reporting, trending analysis, dan visualisasi hasil assessment kondisi peralatan utama pembangkit listrik oleh {brand.vendorName}.
          </p>
        </div>

        {/* Footer Brand Credit */}
        <div className="relative z-10 pt-6 border-t border-white/10 text-xs text-slate-400">
          {brand.clientName && brand.poweredBy
            ? `${brand.clientName} • Powered by ${brand.vendorName}`
            : `${brand.productName} — Solusi Digitalisasi dari ${brand.vendorName}`}
        </div>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md">
          {/* Mobile Logo Lockup */}
          <div className="lg:hidden flex flex-col items-center justify-center mb-8 gap-3">
            <img
              src="/brand/logo.svg"
              alt={brand.vendorName}
              className="h-20 w-auto object-contain"
            />
            <div className="text-center">
              <h1 className="text-2xl font-black text-slate-900 tracking-tight">{brand.productName}</h1>
              <p className="text-xs text-slate-500 font-medium">Salah satu produk dari {brand.vendorName}</p>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Masuk ke Aplikasi</h2>
            <p className="text-sm text-slate-500 mt-1">
              Gunakan kredensial akun internal Anda untuk melanjutkan.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl flex items-center gap-3">
              <span className="material-symbols-outlined text-lg">error</span>
              <span className="text-sm font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-slate-700"
              >
                Email
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-lg">mail</span>
                </span>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@rekadaya.co.id"
                  required
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all outline-none"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-slate-700"
              >
                Password
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-lg">lock</span>
                </span>
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  className="w-full pl-10 pr-10 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-primary/15 transition-all outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer p-1"
                >
                  <span className="material-symbols-outlined text-lg">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-primary hover:bg-[#0A3669] text-white py-2.5 px-4 rounded-xl font-semibold text-sm transition-all shadow-xs active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Memproses...
                </>
              ) : (
                <>
                  Masuk
                  <span className="material-symbols-outlined text-lg">arrow_forward</span>
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Accounts Selection */}
          <div className="mt-6 pt-5 border-t border-slate-200">
            <p className="text-xs font-semibold text-slate-500 mb-2.5">
              Akun Demo (Klik untuk isi cepat):
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@rekadaya.co.id');
                  setPassword('admin123');
                }}
                className="text-left px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] text-slate-700 transition-colors cursor-pointer flex flex-col"
              >
                <span className="font-semibold text-slate-900">Admin</span>
                <span className="text-slate-500 text-[10px]">admin@rekadaya.co.id</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('validator@rekadaya.co.id');
                  setPassword('validator123');
                }}
                className="text-left px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] text-slate-700 transition-colors cursor-pointer flex flex-col"
              >
                <span className="font-semibold text-slate-900">QC Validator</span>
                <span className="text-slate-500 text-[10px]">validator@rekadaya.co.id</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('input@rekadaya.co.id');
                  setPassword('input123');
                }}
                className="text-left px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] text-slate-700 transition-colors cursor-pointer flex flex-col"
              >
                <span className="font-semibold text-slate-900">Operator Input</span>
                <span className="text-slate-500 text-[10px]">input@rekadaya.co.id</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('viewer@rekadaya.co.id');
                  setPassword('viewer123');
                }}
                className="text-left px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-[11px] text-slate-700 transition-colors cursor-pointer flex flex-col"
              >
                <span className="font-semibold text-slate-900">Viewer</span>
                <span className="text-slate-500 text-[10px]">viewer@rekadaya.co.id</span>
              </button>
            </div>
          </div>

          <div className="mt-6 text-center">
            <p className="text-[11px] text-slate-400">
              &copy; {new Date().getFullYear()} {brand.vendorName}. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-surface-background">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
