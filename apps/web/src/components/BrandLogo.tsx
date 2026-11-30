export function BrandLogo() {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        className="h-7 w-7 shrink-0"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="14" fill="#111111" />
        <rect x="14" y="13" width="24" height="34" rx="4" stroke="#FFFFFF" strokeWidth="2.5" />
        <path d="M20 22H32M20 29H28" stroke="#94A3B8" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="44" cy="40" r="11.5" fill="#2563EB" stroke="#111111" strokeWidth="3" />
        <path d="M40 40V40.01M44 36V44M48 38.5V41.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <div className="flex flex-col">
        <span className="font-editorial text-[26px] leading-none text-[var(--text-primary)] tracking-tight">
          BoloHisaab
        </span>
      </div>
    </div>
  );
}
