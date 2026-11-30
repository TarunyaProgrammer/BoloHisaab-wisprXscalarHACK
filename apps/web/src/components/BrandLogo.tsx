export function BrandLogo({ dark = false }: { dark?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        className="h-7 w-7 shrink-0"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
      >
        <rect
          width="64"
          height="64"
          rx="14"
          fill={dark ? 'rgba(255,255,255,0.12)' : '#0B1D16'}
        />
        <rect
          x="14"
          y="13"
          width="24"
          height="34"
          rx="4"
          stroke="#FFFFFF"
          strokeWidth="2.5"
        />
        <path
          d="M20 22H32M20 29H28"
          stroke="#94A3B8"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle
          cx="44"
          cy="40"
          r="11.5"
          fill="#10B981"
          stroke={dark ? '#0B1D16' : '#0B1D16'}
          strokeWidth="3"
        />
        <path
          d="M40 40V40.01M44 36V44M48 38.5V41.5"
          stroke="#FFFFFF"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`font-editorial text-[22px] leading-none tracking-tight ${
          dark ? 'text-white' : 'text-[#0B1D16]'
        }`}
      >
        BoloHisaab
      </span>
    </div>
  );
}
