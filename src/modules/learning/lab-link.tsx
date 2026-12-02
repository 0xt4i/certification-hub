import type { ReactNode } from "react";
import { labUrl } from "./lab-routes";
import type { NavigationTarget } from "./workspace-navigation";

export function LabLink({ target, onNavigate, className, current, onOpen, label, children }: {
  target: NavigationTarget;
  onNavigate: (target: NavigationTarget) => void;
  className?: string;
  current?: boolean;
  onOpen?: () => void;
  label?: string;
  children: ReactNode;
}) {
  const href = labUrl(target);
  return <a href={href} className={className} aria-label={label} aria-current={current ? "page" : undefined} onClick={(event) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    onOpen?.();
    onNavigate(target);
  }}>{children}</a>;
}
