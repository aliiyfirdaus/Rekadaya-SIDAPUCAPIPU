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
    <div className="min-h-screen flex">
      {/* Left Panel — Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-[#00A2C9] via-[#0096D2] to-[#005E82] relative overflow-hidden flex-col justify-between p-12 lg:p-16">
        {/* Glow ambient light beams */}
        <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-white/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-[#FFDE00]/10 rounded-full blur-[100px] pointer-events-none" />

        <div className="relative z-10">
          <div className="inline-block bg-white px-5 py-3 rounded-2xl shadow-md border border-white/20 backdrop-blur-xs">
            <div className="flex items-center gap-3">
              <img src={brand.clientLogoPath || brand.logoPath} alt={brand.clientName || brand.vendorName} className="h-10 w-auto object-contain" />
              {brand.clientName && (
                <div className="border-l border-surface-border pl-3 text-xs font-bold text-on-surface">
                  {brand.clientName}
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="relative z-10 my-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-white text-xs font-semibold mb-4 backdrop-blur-xs">
            <span>Produk Resmi PT Rekadaya</span>
          </div>
          <h1 className="text-5xl lg:text-6xl font-extrabold text-white leading-none tracking-tight">
            {brand.productName}
          </h1>
          <h2 className="text-xl lg:text-2xl font-bold text-[#FFDE00] leading-snug max-w-lg mt-3 drop-shadow-sm">
            {brand.productTagline}
          </h2>
          <p className="text-sky-100/90 text-sm lg:text-base max-w-lg mt-5 leading-relaxed font-normal">
            Platform reporting, trending analysis, dan visualisasi hasil assessment kondisi peralatan utama pembangkit listrik oleh {brand.vendorName}.
          </p>
          <div className="mt-8 pt-4 border-t border-white/20 text-xs text-sky-100/80 font-mono">
            {brand.clientName && brand.poweredBy ? `${brand.clientName} • Powered by ${brand.vendorName}` : `${brand.productName} — Solusi Digitalisasi dari ${brand.vendorName}`}
          </div>
        </div>


      </div>

      {/* Right Panel — Login Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-surface-background">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden flex flex-col items-center justify-center mb-8 gap-2">
            <div className="bg-white p-3 rounded-xl shadow-sm border border-surface-border flex items-center gap-3">
              <img src={brand.clientLogoPath || brand.logoPath} alt={brand.clientName || brand.vendorName} className="h-11 w-auto object-contain" />
              {brand.clientName && <span className="font-bold text-sm text-on-surface">{brand.clientName}</span>}
            </div>
            <div className="text-center mt-1">
              <h1 className="text-2xl font-extrabold text-primary">{brand.productName}</h1>
              <p className="text-xs text-on-surface-variant font-medium">Salah satu produk dari {brand.vendorName}</p>
            </div>
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-on-surface mb-1">Masuk ke Aplikasi</h2>
            <p className="text-on-surface-variant">
              Gunakan kredensial akun internal Anda.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-error-container text-error rounded-lg flex items-center gap-3 animate-fade-in">
              <span className="material-symbols-outlined text-lg">error</span>
              <span className="text-sm font-medium">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="block font-mono text-xs tracking-wider text-on-surface-variant uppercase font-bold"
              >
                Email
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">
                  <span className="material-symbols-outlined text-lg">mail</span>
                </span>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@TODO_REKADAYA_DOMAIN"
                  required
                  autoComplete="email"
                  className="w-full pl-10 pr-4 py-3 bg-white border-2 border-outline-variant rounded-lg text-sm focus:border-primary focus:ring-0 transition-colors"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="password"
                className="block font-mono text-xs tracking-wider text-on-surface-variant uppercase font-bold"
              >
                Password
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant">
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
                  className="w-full pl-10 pr-10 py-3 bg-white border-2 border-outline-variant rounded-lg text-sm focus:border-primary focus:ring-0 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary transition-colors cursor-pointer focus:outline-hidden"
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
              className="w-full bg-primary text-white py-3 rounded-lg font-bold text-sm hover:brightness-110 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-md"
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

          <div className="mt-8 pt-6 border-t border-surface-border text-center space-y-2">
            <p className="text-xs text-on-surface-variant">
              Hubungi administrator jika Anda belum memiliki akun atau
              lupa password.
            </p>
            <p className="text-[11px] text-on-surface-variant/80 font-mono">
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
