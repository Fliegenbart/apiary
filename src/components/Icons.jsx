function iconProps(size) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8",
    strokeLinecap: "round",
    strokeLinejoin: "round",
  };
}

export function BeeIcon({ size = 22 }) {
  return (
    <svg {...iconProps(size)}>
      <ellipse cx="12" cy="14" rx="6" ry="7" />
      <path d="M6 11h12M6 14.5h12M6.5 17.5h11" />
      <path d="M9 7C7 4 4 5 4 5" />
      <path d="M15 7c2-3 5-2 5-2" />
      <circle cx="10" cy="9" r="0.7" fill="currentColor" />
      <circle cx="14" cy="9" r="0.7" fill="currentColor" />
    </svg>
  );
}

export function HiveIcon({ size = 20 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="M12 2 3 7l9 5 9-5-9-5Z" />
      <path d="M3 12l9 5 9-5M3 17l9 5 9-5" />
    </svg>
  );
}

export function HeartIcon({ size = 20 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="M19 14c1.5-1.46 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2C10.5 3.5 9.26 3 7.5 3A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.04 3 5.5l7 7 7-7Z" />
    </svg>
  );
}

export function SunIcon({ size = 20 }) {
  return (
    <svg {...iconProps(size)}>
      <circle cx="12" cy="12" r="4.5" />
      <path d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8" />
    </svg>
  );
}

export function BookIcon({ size = 20 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
    </svg>
  );
}

export function UsersIcon({ size = 20 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.9" />
      <path d="M16 3.1a4 4 0 0 1 0 7.8" />
    </svg>
  );
}

export function JarIcon({ size = 20 }) {
  return (
    <svg {...iconProps(size)}>
      <rect x="6" y="7" width="12" height="14" rx="2" />
      <path d="M8 7V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M6 12h12" />
    </svg>
  );
}

export function BellIcon({ size = 18 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

export function MoonIcon({ size = 18 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    </svg>
  );
}

export function PlusIcon({ size = 18 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="M12 5v14M5 12h14" strokeWidth="2.1" />
    </svg>
  );
}

export function ChevronRightIcon({ size = 16 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="m9 6 6 6-6 6" strokeWidth="2.1" />
    </svg>
  );
}

export function ChevronLeftIcon({ size = 18 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="m15 6-6 6 6 6" strokeWidth="2.1" />
    </svg>
  );
}

export function CheckIcon({ size = 16 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="m5 12 4 4L19 6" strokeWidth="2.2" />
    </svg>
  );
}

export function AlertIcon({ size = 18 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="m10.3 3.9-8.5 14.1A2 2 0 0 0 3.5 21h16.9a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      <path d="M12 9v4M12 17h.01" />
    </svg>
  );
}

export function MicIcon({ size = 18 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3M8 22h8" />
    </svg>
  );
}

export function CameraIcon({ size = 18 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2Z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  );
}

export function MapIcon({ size = 18 }) {
  return (
    <svg {...iconProps(size)}>
      <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export function ShareIcon({ size = 16 }) {
  return (
    <svg {...iconProps(size)}>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
    </svg>
  );
}
