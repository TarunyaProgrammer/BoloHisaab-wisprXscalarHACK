interface ModeIndicatorProps {
  mode: string;
  notice?: string | null;
}

export function ModeIndicator({ mode, notice }: ModeIndicatorProps) {
  if (notice) {
    return (
      <span
        title={notice}
        className="inline-flex max-w-48 items-center truncate rounded-full border border-[var(--pastel-sand-bdr)] bg-[var(--pastel-sand-bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--pastel-sand-text)]"
      >
        Service notice
      </span>
    );
  }

  if (mode === 'unknown') {
    return (
      <span
        title="Could not reach the API. Voice requests will fail until the server is available."
        className="inline-flex items-center rounded-full border border-[var(--pastel-red-bdr)] bg-[var(--pastel-red-bg)] px-2.5 py-1 text-[11px] font-medium text-[var(--pastel-red-text)]"
      >
        API unavailable
      </span>
    );
  }

  const isAi = mode === 'gemini';
  return (
    <span
      title={
        isAi
          ? 'Gemini Flash intent extraction active'
          : 'Demo Mode: deterministic parser active'
      }
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-medium ${
        isAi
          ? 'border-[var(--pastel-green-bdr)] bg-[var(--pastel-green-bg)] text-[var(--pastel-green-text)]'
          : 'border-[var(--border-hairline)] bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
      }`}
    >
      <span>{isAi ? 'Gemini AI Active' : 'Demo Parser'}</span>
    </span>
  );
}
