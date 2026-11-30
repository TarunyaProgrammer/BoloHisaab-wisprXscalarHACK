import { useState, type FormEvent } from 'react';
import { IconArrowRight } from './Icons';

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
        placeholder="Type in Hindi or English... (e.g. Gupta ke liye 5 fan)"
        className="flex-1 rounded-[var(--radius-sm)] bg-[var(--bg-input)] border border-[var(--border-hairline)] px-3.5 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--brand)] focus:outline-none disabled:opacity-50"
      />
      <button
        type="submit"
        disabled={disabled || !value.trim()}
        className="inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] bg-[var(--ink-solid)] px-4 py-2 text-xs font-medium text-white transition hover:bg-[var(--ink-hover)] active:scale-[0.98] disabled:opacity-40"
      >
        <span>Send</span>
        <IconArrowRight className="h-3.5 w-3.5" />
      </button>
    </form>
  );
}
