import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Certification } from "../certifications/domain";
import { destinations, navigation, searchContent, settings } from "./workspace-navigation";
import type { NavigationTarget, SearchEntry, Section } from "./workspace-navigation";
import { Button, Icon } from "@/components/hub-ui";

const portfolioHref = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/portfolio/`;

type ShellProps = {
  certification: Certification | undefined;
  certifications: Certification[];
  section: Section;
  reading?: boolean;
  theme: "light" | "dark" | undefined;
  searchEntries: SearchEntry[];
  loadOtherSearchEntries: () => Promise<{ entries: SearchEntry[]; incomplete: boolean }>;
  onNavigate: (target: NavigationTarget) => void;
  onThemeChange: () => void;
  children: ReactNode;
};

export function WorkspaceShell({ certification, certifications, section, reading, theme, searchEntries, loadOtherSearchEntries, onNavigate, onThemeChange, children }: ShellProps) {
  const drawer = useRef<HTMLDialogElement>(null);
  const search = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLUListElement>(null);
  const searchRequest = useRef(0);
  const [query, setQuery] = useState("");
  const [otherEntries, setOtherEntries] = useState<SearchEntry[]>([]);
  const [searchStatus, setSearchStatus] = useState<"ready" | "loading" | "incomplete">("ready");
  const currentPage = destinations.find((item) => item.id === section);
  const matches = searchContent([...searchEntries, ...otherEntries], query);

  const openSearch = useCallback(() => {
    if (!search.current || search.current.open) return;
    search.current.showModal();
    searchInput.current?.focus();
    if (certifications.length < 2) return;

    const request = ++searchRequest.current;
    setOtherEntries([]);
    setSearchStatus("loading");
    void loadOtherSearchEntries().then(({ entries, incomplete }) => {
      if (request !== searchRequest.current) return;
      setOtherEntries(entries);
      setSearchStatus(incomplete ? "incomplete" : "ready");
    }).catch(() => {
      if (request === searchRequest.current) setSearchStatus("incomplete");
    });
  }, [certifications.length, loadOtherSearchEntries]);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (event.isComposing || !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k") return;
      event.preventDefault();
      drawer.current?.close();
      openSearch();
      searchInput.current?.focus();
    }
    const desktop = window.matchMedia("(min-width: 1024px)");
    const closeDrawer = () => { if (desktop.matches) drawer.current?.close(); };
    window.addEventListener("keydown", handleShortcut);
    desktop.addEventListener("change", closeDrawer);
    return () => {
      window.removeEventListener("keydown", handleShortcut);
      desktop.removeEventListener("change", closeDrawer);
    };
  }, [openSearch]);

  function navigate(target: NavigationTarget) {
    drawer.current?.close();
    search.current?.close();
    onNavigate(target);
  }

  function sidebar(mobile: boolean) {
    return <>
      <div className="hub-brand-row">
        <button className="hub-brand" type="button" onClick={() => navigate({ section: "overview" })}>
          <span className="hub-brand-mark"><Icon name="logo" size={23}/></span>
          <span>Certification Hub<small>Không gian học tập</small></span>
        </button>
        {mobile && <Button variant="quiet" className="hub-icon-button" icon="close" aria-label="Đóng menu" onClick={() => drawer.current?.close()}/>}
      </div>
      {certification && <div className="hub-switcher">
        <span className="hub-switch-icon"><Icon name="certifications" size={18}/></span>
        <div className="hub-switch-body"><span aria-hidden="true">Chứng chỉ đang học</span><strong aria-hidden="true">{certification.examCode || certification.name}</strong></div>
        <Icon name="down" size={16}/>
        <select aria-label="Chọn chứng chỉ" value={certification.id} onChange={(event) => navigate({ section: "overview", certificationId: event.target.value })}>
          {certifications.map((item) => <option key={item.id} value={item.id}>{item.examCode ? `${item.examCode} · ` : ""}{item.name} ({item.vendor})</option>)}
        </select>
      </div>}
      <nav className="hub-navigation" aria-label="Điều hướng chính">
        {navigation.map((group) => <div key={group.label} className="hub-nav-group">
          <p>{group.label}</p>
          {group.items.map((item) => <button type="button" key={item.id} className="hub-nav-item" aria-current={section === item.id ? "page" : undefined} onClick={() => navigate({ section: item.id })}>
            <Icon name={item.id} size={17}/>{item.label}
          </button>)}
        </div>)}
        <div className="hub-nav-group hub-nav-settings"><button type="button" className="hub-nav-item" aria-current={section === settings.id ? "page" : undefined} onClick={() => navigate({ section: settings.id })}>
          <Icon name="settings" size={17}/>{settings.label}
        </button></div>
      </nav>
      <div className="hub-sidebar-footer"><span className="hub-device-dot"/>Lưu trên thiết bị<a href={portfolioHref}>Portfolio</a></div>
    </>;
  }

  return <div className={`learning-shell${reading ? " learning-shell--reader" : ""}`} data-theme={theme}>
    <a className="hub-skip-link" href="#hub-main">Đến nội dung chính</a>
    {!reading && <aside className="hub-sidebar">{sidebar(false)}</aside>}
    <dialog className="hub-drawer" ref={drawer} aria-label="Menu không gian học tập" onClick={(event) => { if (event.target === event.currentTarget) drawer.current?.close(); }}>
      <div className="hub-drawer-content">{sidebar(true)}</div>
    </dialog>
    <div className="hub-content">
      {!reading && <header className="hub-topbar">
        <div className="hub-breadcrumb">
          <Button variant="quiet" className="hub-mobile-menu hub-icon-button" icon="menu" aria-label="Mở menu" aria-haspopup="dialog" onClick={() => drawer.current?.showModal()}/>
          <span className="hub-crumb-parent">Không gian học tập</span><span className="hub-crumb-divider"><Icon name="right" size={14}/></span>
          <span>{currentPage?.label}</span>
        </div>
        <div className="hub-topbar-actions">
          <div className="hub-search-control">
            <button type="button" className="hub-search-trigger" aria-label="Tìm kiếm trong không gian học tập" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K" onClick={openSearch}>
              <Icon name="search" size={17}/><span>Tìm kiếm</span>
            </button>
            <kbd aria-hidden="true">Ctrl K</kbd>
          </div>
          <Button variant="quiet" className="hub-icon-button" aria-label="Đổi giao diện sáng hoặc tối" onClick={onThemeChange}>
            <span className="hub-theme-moon"><Icon name="moon" size={16}/></span>
            <span className="hub-theme-sun"><Icon name="sun" size={16}/></span>
          </Button>
        </div>
      </header>}
      <main id="hub-main" className="hub-main" tabIndex={-1}>{children}</main>
    </div>
    <dialog ref={search} className="hub-search-dialog" aria-labelledby="hub-search-title" onClose={() => {
      searchRequest.current++;
      setQuery("");
      setOtherEntries([]);
      setSearchStatus("ready");
    }} onClick={(event) => { if (event.target === event.currentTarget) search.current?.close(); }}>
      <div className="hub-command">
        <h2 id="hub-search-title" className="sr-only">Tìm kiếm trong không gian học tập</h2>
        <div className="hub-command-field">
          <Icon name="search"/>
          <input ref={searchInput} type="search" value={query} maxLength={140} onChange={(event) => setQuery(event.target.value)} placeholder="Tìm bài học, chứng chỉ, tài liệu..." aria-label="Từ khóa tìm kiếm" onKeyDown={(event) => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "ArrowDown") { event.preventDefault(); results.current?.querySelector("button")?.focus(); }
            if (event.key === "Enter" && matches[0]) { event.preventDefault(); navigate(matches[0]); }
          }}/>
          <Button variant="quiet" className="hub-icon-button" icon="close" aria-label="Đóng tìm kiếm" onClick={() => search.current?.close()}/>
        </div>
        <div className="hub-command-results">
          <p className="hub-command-caption" role="status">{query.trim() ? `${matches.length}${matches.length === 20 ? "+" : ""} kết quả` : "Đi nhanh"}</p>
          {searchStatus === "loading" && <p className="hub-command-empty" role="status">Đang đọc nội dung của chứng chỉ khác…</p>}
          {searchStatus === "incomplete" && <p className="hub-command-empty" role="status">Một số chứng chỉ chưa tải được nội dung.</p>}
          {matches.length === 0 && searchStatus !== "loading" && <p className="hub-command-empty">Thử tên, mã chứng chỉ hoặc từ khóa khác.</p>}
          <ul ref={results} onKeyDown={(event) => {
            if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
            const buttons = [...event.currentTarget.querySelectorAll("button")];
            const index = buttons.findIndex((button) => button === document.activeElement);
            event.preventDefault();
            if (event.key === "ArrowUp" && index === 0) searchInput.current?.focus();
            else buttons[Math.min(buttons.length - 1, Math.max(0, index + (event.key === "ArrowDown" ? 1 : -1)))]?.focus();
          }}>
            {matches.map((item) => <li key={`${item.section}:${item.certificationId ?? ""}:${item.itemId ?? ""}`}><button type="button" onClick={() => navigate(item)}><Icon name={item.section}/><span><strong>{item.title}</strong><small>{item.detail}</small></span><Icon name="right" size={15}/></button></li>)}
          </ul>
        </div>
      </div>
    </dialog>
  </div>;
}
