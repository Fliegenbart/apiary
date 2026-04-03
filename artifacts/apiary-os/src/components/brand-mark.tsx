import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 72" fill="none" className={cn("drop-shadow-sm", className)} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="summ-bg" x1="12" y1="10" x2="60" y2="62" gradientUnits="userSpaceOnUse">
          <stop stopColor="#19140F" />
          <stop offset="1" stopColor="#0F0C09" />
        </linearGradient>
        <linearGradient id="summ-stroke" x1="24" y1="22" x2="48" y2="50" gradientUnits="userSpaceOnUse">
          <stop stopColor="#E2BF84" />
          <stop offset="1" stopColor="#B8863F" />
        </linearGradient>
      </defs>
      <rect x="8" y="8" width="56" height="56" rx="20" fill="url(#summ-bg)" stroke="rgba(226,191,132,0.18)" />
      <path
        d="M46.5 23.5C42.9 20.9 38.3 19.9 33.9 20.8C27.2 22.1 22.3 27.7 22.3 34.4C22.3 41.4 27.9 47 34.8 47C39.1 47 43 44.9 45.5 41.3"
        stroke="url(#summ-stroke)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M49.8 28.2C50.7 30 51.2 31.9 51.2 33.9C51.2 42.8 44 50 35.1 50"
        stroke="url(#summ-stroke)"
        strokeOpacity="0.72"
        strokeWidth="2.3"
        strokeLinecap="round"
      />
      <circle cx="38" cy="35.5" r="3.1" fill="#EBD5AE" />
      <circle cx="50.4" cy="24.1" r="1.8" fill="#E2BF84" />
    </svg>
  );
}
