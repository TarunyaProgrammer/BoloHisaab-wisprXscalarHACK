import type { InvoiceStatus, PaymentStatus } from '@shared/index';

export function StatusBadge({ status }: { status: InvoiceStatus }) {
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

export function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const styles: Record<PaymentStatus, { bg: string; label: string }> = {
    PAID: {
      bg: 'bg-[var(--pastel-green-bg)] text-[var(--pastel-green-text)] border-[var(--pastel-green-bdr)]',
      label: 'Paid',
    },
    PARTIAL: {
      bg: 'bg-[var(--pastel-sand-bg)] text-[var(--pastel-sand-text)] border-[var(--pastel-sand-bdr)]',
      label: 'Partially paid',
    },
    UNPAID: {
      bg: 'bg-[var(--pastel-red-bg)] text-[var(--pastel-red-text)] border-[var(--pastel-red-bdr)]',
      label: 'Unpaid',
    },
  };

  const current = styles[status];

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${current.bg}`}
    >
      {current.label}
    </span>
  );
}
