/** Inline icon set (lucide-style, 18px). No icon dependency. */

type P = { size?: number; className?: string };

const base = (size = 18) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export const Star = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="m12 3 2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.8 6.2 20.9l1.1-6.5L2.6 9.8l6.5-.9z" />
  </svg>
);

export const Search = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

export const Plus = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const ChevronDown = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export const Sparkles = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M12 3v4M12 17v4M3 12h4M17 12h4" />
    <path d="M6.5 6.5 9 9M15 15l2.5 2.5M17.5 6.5 15 9M9 15l-2.5 2.5" />
  </svg>
);

export const Sliders = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="10" cy="17" r="2" />
  </svg>
);

export const ShieldAlert = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" />
    <path d="M12 8v4M12 15.5h.01" />
  </svg>
);

export const ShieldCheck = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

export const AlertTriangle = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M12 4 3 20h18z" />
    <path d="M12 10v4M12 17h.01" />
  </svg>
);

export const CheckCircle = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <circle cx="12" cy="12" r="9" />
    <path d="m8.5 12 2.5 2.5 4.5-5" />
  </svg>
);

export const Home = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <path d="M9 21v-8h6v8" />
  </svg>
);

export const Bars = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M5 20V10M12 20V4M19 20v-6" />
  </svg>
);

export const Nodes = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <circle cx="12" cy="5" r="2.2" />
    <circle cx="6" cy="18" r="2.2" />
    <circle cx="18" cy="18" r="2.2" />
    <path d="M12 7.2 7 16M12 7.2 17 16M8.2 18h7.6" />
  </svg>
);

export const Sigma = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M17 5H7l6 7-6 7h10" />
  </svg>
);

export const Rocket = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M5 15c-1 3 0 5 0 5s2 1 5 0" />
    <path d="M14 4c3 0 6 3 6 6-2 5-6 7-9 8l-3-3c1-3 3-7 6-9.5" />
    <circle cx="15" cy="9" r="1.5" />
  </svg>
);

export const Grid = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <rect x="3" y="3" width="7" height="7" rx="1.5" />
    <rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" />
    <rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
);

export const Book = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z" />
    <path d="M8 3v18" />
  </svg>
);

export const Settings = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19 12a7 7 0 0 0-.1-1l2-1.5-2-3.4-2.3 1a7 7 0 0 0-1.7-1L14.5 3h-5l-.4 2.5a7 7 0 0 0-1.7 1l-2.3-1-2 3.4L5.1 11a7 7 0 0 0 0 2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 1.7 1L9.5 21h5l.4-2.5a7 7 0 0 0 1.7-1l2.3 1 2-3.4-2-1.5c.05-.33.1-.66.1-1z" />
  </svg>
);

export const Magnify = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <path d="M4 6h16M4 12h10M4 18h7" />
  </svg>
);

export const Person = ({ size, className }: P) => (
  <svg {...base(size)} className={className}>
    <circle cx="12" cy="8" r="3.5" />
    <path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6" />
  </svg>
);

export const Logo = ({ size = 22 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2.2 20.5 7v10L12 21.8 3.5 17V7z" fill="#2e7f7a" />
    <path d="M12 7.2v9.6M7.4 12h9.2" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" />
  </svg>
);
