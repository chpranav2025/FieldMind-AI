import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon;
}

export default function StatCard({ title, value, subtitle, icon: Icon }: StatCardProps) {
  return (
    <div className="rounded-xl border border-cream-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium text-slate-500">{title}</p>
        {Icon && <Icon className="h-4 w-4 shrink-0 text-forest-700" aria-hidden="true" />}
      </div>
      <p className="mt-2.5 font-display text-2xl font-bold tracking-tight text-[#111c14] tabular-nums">
        {value}
      </p>
      {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
    </div>
  );
}
