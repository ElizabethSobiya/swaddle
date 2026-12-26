import { cn } from '@/lib/utils';

/**
 * Hand-drawn style inline SVGs. They stay in the bundle rather than loading
 * from a CDN, so the deployed client has no external image dependency.
 */

const babyPalettes = [
  { skin: '#f0c9a4', hair: '#3f2a1d', cheek: '#f0a08f', accent: '#5eead4' },
  { skin: '#f6d9c2', hair: '#8d6239', cheek: '#f3a9a0', accent: '#fbbf24' },
  { skin: '#b4784f', hair: '#2b1a12', cheek: '#c4705c', accent: '#a5b4fc' },
];

export function BabyAvatar({
  name,
  variant = 0,
  className,
}: {
  name: string;
  variant?: number;
  className?: string;
}) {
  const palette = babyPalettes[variant % babyPalettes.length];
  return (
    <svg
      viewBox="0 0 64 64"
      role="img"
      aria-label={`Illustration of ${name}`}
      className={cn('h-12 w-12 shrink-0', className)}
    >
      <circle cx="32" cy="32" r="31" fill={palette.accent} opacity="0.25" />
      {/* Hair tuft, so the three demo babies are told apart at a glance. */}
      <path
        d="M22 20c2-7 18-7 20 0-3-3-7-4-10-2-3-2-7-1-10 2Z"
        fill={palette.hair}
      />
      <circle cx="32" cy="34" r="17" fill={palette.skin} />
      <circle cx="26" cy="32" r="2.1" fill="#3f3f46" />
      <circle cx="38" cy="32" r="2.1" fill="#3f3f46" />
      <circle cx="21" cy="38" r="3" fill={palette.cheek} opacity="0.65" />
      <circle cx="43" cy="38" r="3" fill={palette.cheek} opacity="0.65" />
      <path
        d="M27 40c1.6 2 3.2 3 5 3s3.4-1 5-3"
        fill="none"
        stroke="#3f3f46"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SleepingBabyScene({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 140"
      aria-hidden="true"
      className={cn('h-auto w-full', className)}
    >
      {/* Blanket */}
      <path
        d="M18 108c0-26 22-46 50-46h54c28 0 50 20 50 46v10H18Z"
        fill="currentColor"
        opacity="0.16"
      />
      <path
        d="M34 118c6-18 24-30 48-30h34c24 0 42 12 48 30Z"
        fill="currentColor"
        opacity="0.24"
      />
      {/* Head */}
      <circle cx="84" cy="70" r="24" fill="#f0c9a4" />
      <path
        d="M62 62c4-14 36-16 44-2-6-5-14-7-22-4-8-3-16-1-22 6Z"
        fill="#3f2a1d"
      />
      <path
        d="M74 70c1.6 1.6 3.6 1.6 5.2 0M89 70c1.6 1.6 3.6 1.6 5.2 0"
        fill="none"
        stroke="#3f3f46"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="70" cy="78" r="3.4" fill="#f0a08f" opacity="0.6" />
      <path
        d="M80 80c2 2 6 2 8 0"
        fill="none"
        stroke="#3f3f46"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* Sleep marks */}
      <path
        d="M120 44h12l-12 14h12"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        opacity="0.5"
      />
      <path
        d="M140 24h9l-9 10h9"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.35"
      />
    </svg>
  );
}

export function EmptyBasketScene({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 120"
      aria-hidden="true"
      className={cn('mx-auto h-auto w-36', className)}
    >
      <path
        d="M30 50h100l-10 54a8 8 0 0 1-8 7H48a8 8 0 0 1-8-7Z"
        fill="currentColor"
        opacity="0.14"
      />
      <path
        d="M30 50h100l-10 54a8 8 0 0 1-8 7H48a8 8 0 0 1-8-7Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        opacity="0.5"
      />
      <path
        d="M56 50c0-18 10-30 24-30s24 12 24 30"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.5"
      />
      <circle cx="68" cy="78" r="5" fill="currentColor" opacity="0.3" />
      <circle cx="92" cy="86" r="4" fill="currentColor" opacity="0.22" />
    </svg>
  );
}

export function RattleScene({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 120"
      aria-hidden="true"
      className={cn('mx-auto h-auto w-32', className)}
    >
      <circle
        cx="78"
        cy="46"
        r="28"
        fill="currentColor"
        opacity="0.16"
        stroke="currentColor"
        strokeWidth="3"
      />
      <circle cx="68" cy="40" r="4" fill="currentColor" opacity="0.5" />
      <circle cx="88" cy="50" r="3.4" fill="currentColor" opacity="0.4" />
      <rect
        x="72"
        y="72"
        width="12"
        height="34"
        rx="6"
        fill="currentColor"
        opacity="0.28"
      />
      <path
        d="M118 30c6 4 6 14 0 18M130 22c10 8 10 26 0 34"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.4"
      />
    </svg>
  );
}
