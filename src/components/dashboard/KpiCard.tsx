 'use client';

interface KpiCardProps {
  label: string;
  value: number | string;
  icon: string;
  variant?: 'default' | 'good' | 'fair' | 'poor' | 'bad' | 'primary';
  subtitle?: string;
}

const VARIANT_STYLES: Record<string, { iconBg: string; iconColor: string; valueColor: string; fill?: boolean }> = {
  default: {
    iconBg: 'bg-slate-100',
    iconColor: 'text-slate-600',
    valueColor: 'text-slate-900',
    fill: false,
  },
  primary: {
    iconBg: 'bg-blue-50',
    iconColor: 'text-[#0D4386]',
    valueColor: 'text-[#0D4386]',
    fill: false,
  },
  good: {
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    valueColor: 'text-emerald-700',
    fill: true,
  },
  fair: {
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    valueColor: 'text-amber-700',
    fill: true,
  },
  poor: {
    iconBg: 'bg-orange-50',
    iconColor: 'text-orange-600',
    valueColor: 'text-orange-700',
    fill: true,
  },
  bad: {
    iconBg: 'bg-rose-50',
    iconColor: 'text-rose-600',
    valueColor: 'text-rose-700',
    fill: true,
  },
};

export function KpiCard({ label, value, icon, variant = 'default', subtitle }: KpiCardProps) {
  const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.default;

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-sm transition-all duration-200 flex flex-col justify-between">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider truncate">
          {label}
        </span>
        <div
          className={`h-9 w-9 rounded-xl ${styles.iconBg} ${styles.iconColor} flex items-center justify-center shrink-0`}
        >
          <span
            className="material-symbols-outlined text-xl select-none"
            style={styles.fill ? { fontVariationSettings: "'FILL' 1" } : undefined}
          >
            {icon}
          </span>
        </div>
      </div>

      <div className="mt-3">
        <span className={`text-2xl lg:text-3xl font-extrabold tracking-tight ${styles.valueColor}`}>
          {value}
        </span>
        {subtitle && (
          <p className="text-xs text-slate-500 font-medium mt-1">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
