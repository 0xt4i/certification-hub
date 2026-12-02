import type { ButtonHTMLAttributes, ReactNode } from "react";

const iconPaths = {
  logo: <><path d="M12 3 3 8l9 5 9-5-9-5Z"/><path d="m5 11 7 4 7-4M5 15l7 4 7-4"/></>,
  overview: <><rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/></>,
  certifications: <><path d="M8 16H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-3M7 8h6M7 11h3"/><circle cx="12" cy="15" r="3"/><path d="m10 17-1 4 3-1 3 1-1-4"/></>,
  theory: <><circle cx="5" cy="5" r="2"/><circle cx="19" cy="19" r="2"/><path d="M7 5h8a4 4 0 0 1 0 8H9a3 3 0 0 0 0 6h8"/></>,
  knowledge: <><path d="M12 6C9 3 5 3 2 5v14c3-2 7-2 10 1 3-3 7-3 10-1V5c-3-2-7-2-10 1Zm0 0v14"/></>,
  materials: <><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M3 10h18"/></>,
  flashcards: <><rect x="6" y="4" width="14" height="13" rx="2"/><path d="M16 20H6a3 3 0 0 1-3-3V8M10 9h6m-6 4h4"/></>,
  practice: <><circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 0 1 6 0c0 2-3 2-3 4m0 3h.01"/></>,
  exam: <><path d="M9 4H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="m8 13 2 2 5-5"/></>,
  labs: <><path d="M9 3h6m-5 0v7L5 18a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M8 15h8"/></>,
  planner: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-12 5h2m3 0h2"/></>,
  analytics: <><path d="M3 3v18h18M8 16v-4m5 4V8m5 8V5"/></>,
  settings: <><circle cx="12" cy="12" r="3"/><path d="M10 3h4l.6 2.4 2 .9 2.2-1.2 2.1 2.1-1.2 2.2.9 2L23 12l-2.4.6-.9 2 1.2 2.2-2.1 2.1-2.2-1.2-2 .9L14 21h-4l-.6-2.4-2-.9-2.2 1.2L3.1 17l1.2-2.2-.9-2L1 12l2.4-.6.9-2-1.2-2.2 2.1-2.1 2.2 1.2 2-.9Z"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>,
  moon: <path d="M20 15a8.5 8.5 0 0 1-11-11A8.5 8.5 0 1 0 20 15Z"/>,
  menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  down: <path d="m7 10 5 5 5-5"/>,
  right: <path d="m9 6 6 6-6 6"/>,
  left: <path d="m15 6-6 6 6 6"/>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  plus: <path d="M12 5v14M5 12h14"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  device: <><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4"/></>,
  upload: <path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/>,
  download: <path d="M12 4v12m-5-5 5 5 5-5M4 16v4h16v-4"/>,
} satisfies Record<string, ReactNode>;

export type IconName = keyof typeof iconPaths;

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{iconPaths[name]}</svg>;
}

export function Button({ variant = "secondary", icon, children, className = "", type = "button", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "quiet";
  icon?: IconName;
}) {
  return <button {...props} type={type} className={`hub-button hub-button--${variant} ${className}`}>{icon && <Icon name={icon} size={16}/>} {children}</button>;
}

export function EmptyState({ icon, title, children, action }: { icon: IconName; title: string; children: ReactNode; action?: ReactNode }) {
  return <div className="hub-empty"><span className="hub-tile"><Icon name={icon}/></span><h2>{title}</h2><p>{children}</p>{action}</div>;
}

export function ViewHeading({ title, children, actions }: { title: string; children?: ReactNode; actions?: ReactNode }) {
  return <div className="hub-view-heading"><div><h1 id="hub-view-title" tabIndex={-1}>{title}</h1>{children && <p>{children}</p>}</div>{actions && <div className="hub-actions">{actions}</div>}</div>;
}
