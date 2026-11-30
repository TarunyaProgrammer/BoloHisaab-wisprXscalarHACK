import { useState, type FormEvent } from 'react';

interface FallbackTextInputProps {
  onSubmit: (text: string) => void;
  disabled: boolean;
}

export function FallbackTextInput({ onSubmit, disabled }: FallbackTextInputProps) {
  const [value, setValue] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSubmit(trimmed);
    setValue('');
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 w-full">
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        disabled={disabled}
        placeholder="यहाँ टाइप करें... (e.g. Gupta ke liye 5 fan ka invoice)"
        className="flex-1 rounded-[var(--radius-md)] bg-[var(--bg-input)] border border-white/10 px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand)] focus:outline-none disabled:opacity-50"
      />
      <button
        type="submit"
        disabled={disabled || !value.trim()}
        className="rounded-[var(--radius-md)] bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-[var(--brand-glow)] disabled:opacity-40"
      >
        Send
      </button>
    </form>
  );
}
