interface ModeIndicatorProps {
  mode: string;
}

export function ModeIndicator({ mode }: ModeIndicatorProps) {
  const isAi = mode === 'gemini';
  return (
    <span
      title={
        isAi
          ? 'Gemini Flash intent extraction active'
          : 'Demo Mode: deterministic parser active'
      }
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium ${
        isAi
          ? 'border-[var(--pastel-green-bdr)] bg-[var(--pastel-green-bg)] text-[var(--pastel-green-text)]'
          : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          isAi ? 'bg-[#16A34A]' : 'bg-[var(--text-muted)]'
        }`}
      />
      <span>{isAi ? 'Gemini AI Active' : 'Demo Parser'}</span>
    </span>
  );
}
