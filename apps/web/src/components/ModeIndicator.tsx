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
          : 'Demo Mode: GEMINI_API_KEY not set — deterministic mock intent parser active'
      }
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
        isAi
          ? 'border-amber-500/30 bg-amber-500/10 text-[var(--brand)]'
          : 'border-white/10 bg-[var(--bg-card)] text-[var(--text-secondary)]'
      }`}
    >
      <span>{isAi ? '🤖 AI Mode' : '🎭 Demo Mode'}</span>
    </span>
  );
}
