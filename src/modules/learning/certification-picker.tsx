import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/hub-ui";
import { CertificationBadge } from "../certifications/certification-badge";
import type { Certification } from "../certifications/domain";
import { useUiText } from "./website-language-context";

export function CertificationPicker({ certification, certifications, onChoose }: {
  certification: Certification;
  certifications: Certification[];
  onChoose: (id: string) => void;
}) {
  const t = useUiText();
  const [open, setOpen] = useState(false);
  const picker = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const listId = useId();
  const currentId = `${listId}-current`;

  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !picker.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  function closeAndRestoreFocus() {
    setOpen(false);
    trigger.current?.focus();
  }

  function focusOption(key: string) {
    const options = [...(list.current?.querySelectorAll("button") ?? [])];
    const index = options.findIndex((option) => option === document.activeElement);
    if (key === "Home") options[0]?.focus();
    else if (key === "End") options.at(-1)?.focus();
    else if (index === -1) (key === "ArrowUp" ? options.at(-1) : options[0])?.focus();
    else options[(index + (key === "ArrowUp" ? -1 : 1) + options.length) % options.length]?.focus();
  }

  return <div ref={picker} className="hub-cert-picker" onBlur={(event) => {
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  }} onKeyDown={(event) => {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      closeAndRestoreFocus();
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp" && (!open || !["Home", "End"].includes(event.key))) return;
    event.preventDefault();
    if (open) focusOption(event.key);
    else {
      const key = event.key;
      setOpen(true);
      requestAnimationFrame(() => focusOption(key));
    }
  }}>
    <button ref={trigger} type="button" className="hub-switcher" aria-label={t("Chọn chứng chỉ")}
      aria-expanded={open} aria-controls={listId} aria-describedby={currentId} onClick={() => setOpen(!open)}>
      <CertificationBadge certificationId={certification.id}/>
      <span className="hub-switch-body">
        <span>{t("Chứng chỉ đang học")}</span>
        <strong>{certification.examCode || certification.name}</strong>
      </span>
      <span id={currentId} className="sr-only">{certification.name}</span>
      <Icon name="down" size={16}/>
    </button>
    <ul ref={list} id={listId} className="hub-cert-options" aria-label={t("Danh sách chứng chỉ")} hidden={!open}>
      {certifications.map((item) => <li key={item.id}>
        <button type="button" className="hub-cert-option" aria-current={item.id === certification.id ? "true" : undefined}
          onClick={() => {
            closeAndRestoreFocus();
            if (item.id !== certification.id) onChoose(item.id);
          }}>
          <CertificationBadge certificationId={item.id}/>
          <span className="hub-cert-option-copy">
            <strong>{item.examCode || item.name}</strong>
            <small>{item.examCode ? item.name : item.vendor}</small>
          </span>
          {item.id === certification.id && <Icon name="check" size={15}/>}
        </button>
      </li>)}
    </ul>
  </div>;
}
