import React from 'react';

type Props = { className?: string; size?: number };

const svg = (children: React.ReactNode, size = 24) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={1.6}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {children}
  </svg>
);

export const IconHome = ({ className, size }: Props) => (
  <span className={className}>{svg(<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-8.5z" />, size)}</span>
);
export const IconKey = ({ className, size }: Props) => (
  <span className={className}>{svg(<><circle cx="8" cy="14" r="3" /><path d="M10.5 11.5 20 4l-2 2 2 2-2 2 2 2-3 3" /></>, size)}</span>
);
export const IconScale = ({ className, size }: Props) => (
  <span className={className}>{svg(<><path d="M12 3v18" /><path d="M5 7h14" /><path d="M5 7 3 13a3 3 0 0 0 6 0L7 7" /><path d="M17 7l-2 6a3 3 0 0 0 6 0l-2-6" /></>, size)}</span>
);
export const IconChart = ({ className, size }: Props) => (
  <span className={className}>{svg(<><path d="M3 3v18h18" /><path d="M7 15l4-4 3 3 5-6" /></>, size)}</span>
);
export const IconVideo = ({ className, size }: Props) => (
  <span className={className}>{svg(<><rect x="3" y="6" width="12" height="12" rx="2" /><path d="M15 10l6-3v10l-6-3" /></>, size)}</span>
);
export const IconBriefcase = ({ className, size }: Props) => (
  <span className={className}>{svg(<><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /><path d="M3 12h18" /></>, size)}</span>
);
export const IconTrend = ({ className, size }: Props) => (
  <span className={className}>{svg(<><path d="M3 17l6-6 4 4 8-8" /><path d="M17 7h4v4" /></>, size)}</span>
);
export const IconShield = ({ className, size }: Props) => (
  <span className={className}>{svg(<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" />, size)}</span>
);
export const IconSearch = ({ className, size }: Props) => (
  <span className={className}>{svg(<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>, size)}</span>
);
export const IconMapPin = ({ className, size }: Props) => (
  <span className={className}>{svg(<><path d="M12 21s-7-6.5-7-12a7 7 0 1 1 14 0c0 5.5-7 12-7 12z" /><circle cx="12" cy="9" r="2.5" /></>, size)}</span>
);
export const IconPhone = ({ className, size }: Props) => (
  <span className={className}>{svg(<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.2-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7A2 2 0 0 1 22 16.9z" />, size)}</span>
);
export const IconMail = ({ className, size }: Props) => (
  <span className={className}>{svg(<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>, size)}</span>
);
export const IconClock = ({ className, size }: Props) => (
  <span className={className}>{svg(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>, size)}</span>
);
export const IconBuilding = ({ className, size }: Props) => (
  <span className={className}>{svg(<><rect x="4" y="3" width="16" height="18" rx="1" /><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3" /></>, size)}</span>
);
export const IconVilla = ({ className, size }: Props) => (
  <span className={className}>{svg(<><path d="M3 21V10l9-7 9 7v11" /><path d="M9 21v-6h6v6" /><path d="M3 10h18" /></>, size)}</span>
);
export const IconLand = ({ className, size }: Props) => (
  <span className={className}>{svg(<><path d="M3 20 8 12l4 5 3-4 6 7" /><path d="M3 20h18" /></>, size)}</span>
);
export const IconHammer = ({ className, size }: Props) => (
  <span className={className}>{svg(<><path d="M14 6l4 4-8 8-4-4 8-8z" /><path d="M18 2l4 4" /><path d="M10 14 4 20" /></>, size)}</span>
);
export const IconHeart = ({ className, size }: Props) => (
  <span className={className}>{svg(<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />, size)}</span>
);
export const IconArea = ({ className, size }: Props) => (
  <span className={className}>{svg(<><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 3v18" /></>, size)}</span>
);
export const IconBed = ({ className, size }: Props) => (
  <span className={className}>{svg(<><path d="M3 18v-7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v7" /><path d="M3 18h18" /><path d="M7 9V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" /></>, size)}</span>
);
export const IconBath = ({ className, size }: Props) => (
  <span className={className}>{svg(<><path d="M3 12h18v3a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4v-3z" /><path d="M7 12V7a2 2 0 0 1 2-2h1" /><path d="M17 4v3" /></>, size)}</span>
);
export const IconFloor = ({ className, size }: Props) => (
  <span className={className}>{svg(<><path d="M3 21h18" /><path d="M5 21V8l7-5 7 5v13" /><path d="M9 21v-5h6v5" /></>, size)}</span>
);
export const IconStar = ({ className, size }: Props) => (
  <span className={className}>{svg(<path d="m12 3 2.9 6 6.6.9-4.8 4.6 1.1 6.5L12 17.8 5.2 21l1.1-6.5L1.5 9.9 8.1 9z" />, size)}</span>
);
export const IconArrowLeft = ({ className, size }: Props) => (
  <span className={className}>{svg(<path d="M19 12H5m7 7-7-7 7-7" />, size)}</span>
);
export const IconArrowRight = ({ className, size }: Props) => (
  <span className={className}>{svg(<path d="M5 12h14m-7-7 7 7-7 7" />, size)}</span>
);
export const IconMenu = ({ className, size }: Props) => (
  <span className={className}>{svg(<><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></>, size)}</span>
);
export const IconClose = ({ className, size }: Props) => (
  <span className={className}>{svg(<><path d="M6 6l12 12" /><path d="M18 6 6 18" /></>, size)}</span>
);
export const IconCalendar = ({ className, size }: Props) => (
  <span className={className}>{svg(<><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 9h18M8 3v4M16 3v4" /></>, size)}</span>
);

export const ICONS = {
  home: IconHome,
  key: IconKey,
  scale: IconScale,
  chart: IconChart,
  video: IconVideo,
  briefcase: IconBriefcase,
  trend: IconTrend,
  shield: IconShield,
  search: IconSearch,
  pin: IconMapPin,
  phone: IconPhone,
  mail: IconMail,
  clock: IconClock,
  building: IconBuilding,
  villa: IconVilla,
  land: IconLand,
  hammer: IconHammer,
  heart: IconHeart,
  area: IconArea,
  bed: IconBed,
  bath: IconBath,
  floor: IconFloor,
  star: IconStar,
  arrowLeft: IconArrowLeft,
  arrowRight: IconArrowRight,
  menu: IconMenu,
  close: IconClose,
};

export default ICONS;