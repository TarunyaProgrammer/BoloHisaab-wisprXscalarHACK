import type { InvoiceStatus } from '@shared/index';

interface StatusBadgeProps {
  status: InvoiceStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const styles: Record<
    InvoiceStatus,
    { bg: string; dot: string; label: string }
  > = {
    DRAFT: {
      bg: 'bg-[var(--pastel-sand-bg)] text-[var(--pastel-sand-text)] border-[var(--pastel-sand-bdr)]',
      dot: 'bg-[#D97706]',
      label: 'Draft',
    },
    CONFIRMED: {
      bg: 'bg-[var(--pastel-green-bg)] text-[var(--pastel-green-text)] border-[var(--pastel-green-bdr)]',
      dot: 'bg-[#16A34A]',
      label: 'Confirmed',
    },
    CANCELLED: {
      bg: 'bg-[var(--pastel-red-bg)] text-[var(--pastel-red-text)] border-[var(--pastel-red-bdr)]',
      dot: 'bg-[#DC2626]',
      label: 'Cancelled',
    },
  };

  const current = styles[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide ${current.bg}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${current.dot}`} />
      <span>{current.label}</span>
    </span>
  );
}
