import type { InvoiceStatus } from '@shared/index';

interface StatusBadgeProps {
  status: InvoiceStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const styles: Record<InvoiceStatus, string> = {
    DRAFT: 'bg-amber-500/15 text-[var(--warning)] border-amber-500/30',
    CONFIRMED: 'bg-emerald-500/15 text-[var(--success)] border-emerald-500/30',
    CANCELLED: 'bg-red-500/15 text-[var(--error)] border-red-500/30',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      {status}
    </span>
  );
}
