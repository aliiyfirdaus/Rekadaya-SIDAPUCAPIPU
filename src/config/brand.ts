/**
 * Centralized Brand & White-Label Configuration
 * PT Rekadaya (White-Label Ready)
 *
 * Nilai default dapat dioverride melalui environment variables (NEXT_PUBLIC_*).
 * Semua komponen UI, metadata, header, sidebar, footer, dan dokumen ekspor
 * membaca konfigurasi dari file ini.
 */

export interface BrandConfig {
  vendorName: string;
  productName: string;
  productTagline: string;
  logoPath: string;
  faviconPath: string;
  primaryColor: string;
  supportEmail: string;
  websiteUrl: string;
  clientName: string;
  clientLogoPath: string;
  poweredBy: boolean;
}

export const brand: BrandConfig = {
  vendorName: process.env.NEXT_PUBLIC_VENDOR_NAME ?? "PT Rekadaya",
  productName: process.env.NEXT_PUBLIC_PRODUCT_NAME ?? "Rekadaya Asset Assessment System",
  productTagline: process.env.NEXT_PUBLIC_PRODUCT_TAGLINE ?? "Sistem Digitalisasi Assessment Peralatan Utama Pembangkit Listrik",
  logoPath: process.env.NEXT_PUBLIC_LOGO_PATH ?? "/brand/logo.svg",
  faviconPath: process.env.NEXT_PUBLIC_FAVICON_PATH ?? "/brand/favicon.ico",
  primaryColor: process.env.NEXT_PUBLIC_PRIMARY_COLOR ?? "TODO_REKADAYA_PRIMARY_COLOR",
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "TODO_REKADAYA_SUPPORT_EMAIL",
  websiteUrl: process.env.NEXT_PUBLIC_WEBSITE_URL ?? "TODO_REKADAYA_WEBSITE",
  // White-label: identitas klien pembeli produk (jika dikonfigurasi)
  clientName: process.env.NEXT_PUBLIC_CLIENT_NAME ?? "",
  clientLogoPath: process.env.NEXT_PUBLIC_CLIENT_LOGO_PATH ?? "",
  poweredBy: true,
};
