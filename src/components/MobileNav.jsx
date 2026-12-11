import { useTranslation } from 'react-i18next';
import { languageIndex } from '../i18n/languages.js';
import { useAssistantPersona } from '../context/AssistantAppearanceContext';
import { useAstra } from '../context/AstraContext';
import { useContext, useEffect, useRef } from 'react';
import { ThemeContext } from '../context/ThemeState';
import { Home, Code2, Sparkles, Menu, X } from 'lucide-react';
import { HeaderActions, portfolioLinks } from './Navbar';
import { sections } from './Sidebar';

export default function MobileNav({ active, onSelect, onSectionLink }) {
  const { t, i18n } = useTranslation();
  const persona = useAssistantPersona('full');
  const { openFull } = useAstra();
  const dialog = useRef(null);
  const menuButton = useRef(null);
  const { theme } = useContext(ThemeContext) ?? {};
  const closeMenu = () => {
    if (!dialog.current?.open) return;
    dialog.current.close();
    menuButton.current?.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (theme === 'rick-morty' && dialog.current?.open) closeMenu();
  }, [theme]);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 768px)');
    const close = () => { if (desktop.matches) dialog.current?.close(); };
    desktop.addEventListener('change', close);
    return () => desktop.removeEventListener('change', close);
  }, []);
  const index = languageIndex(i18n.language);
  const chat = Boolean(onSelect);
  const target = 'flex min-h-12 min-w-12 flex-col items-center justify-center gap-1 rounded-xl px-3 py-2 text-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';
  return <>
    <nav className="mobile-nav fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 gap-3 border-t border-line bg-panel px-4 pt-2 pb-[max(8px,env(safe-area-inset-bottom))]" aria-label={t("interface.MobileNav.mainNavigation")}>
      {chat ? <>
        <button className={target} onClick={() => onSelect('home')} aria-current={active === 'home' ? 'page' : undefined}><Sparkles size={20} aria-hidden="true" />{persona?.name ?? 'Astra'}</button>
        <button className={target} onClick={() => onSelect('projects')} aria-current={active === 'projects' ? 'page' : undefined}><Code2 size={20} aria-hidden="true" />{t("interface.MobileNav.projects")}</button>
      </> : <>
        <a className={target} href="/chat" onClick={openFull}><Sparkles size={20} aria-hidden="true" />{persona?.name ?? 'Astra'}</a>
        <a className={target} href="#projetos" onClick={onSectionLink} aria-current={active === 'projetos' ? 'location' : undefined}><Code2 size={20} aria-hidden="true" />{t("interface.MobileNav.projects")}</a>
      </>}
      <button ref={menuButton} className={target} onClick={() => dialog.current.showModal()}><Menu size={20} aria-hidden="true" />{t("navbar.menu")}</button>
    </nav>
    <dialog ref={dialog} className="mobile-menu fixed inset-x-0 bottom-0 top-auto m-0 max-h-[80dvh] w-full max-w-none overflow-y-auto rounded-t-2xl border border-line bg-panel p-5 pb-[max(20px,env(safe-area-inset-bottom))] text-ink" aria-labelledby="mobile-menu-title"
      onCancel={event => { event.preventDefault(); closeMenu(); }}
      onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); closeMenu(); } }}
      onClick={event => { if (event.target === event.currentTarget) closeMenu(); }}>
      <div className="mb-4 flex items-center justify-between gap-4"><h2 id="mobile-menu-title" className="text-lg font-semibold">{t("interface.MobileNav.explorePortfolio")}</h2><button autoFocus className={target} aria-label={t("interface.MobileNav.closeMenu")} onClick={closeMenu}><X aria-hidden="true" /></button></div>
      <nav className="flex flex-col gap-3" aria-label={t("interface.MobileNav.moreSections")}>
        {chat && <a className={target} href="/"><Home size={20} aria-hidden="true" />{t("interface.MobileNav.portfolio")}</a>}
        {(chat ? sections : portfolioLinks).map(row => {
          const [id] = row;
          const label = row[index + (chat ? 2 : 1)];
          return chat ? <button key={id} className={target} aria-current={active === id ? 'page' : undefined} onClick={() => { onSelect(id); closeMenu(); }}>{label}</button> : (
            <a key={id} className={target} href={`#${id}`} aria-current={active === id ? 'location' : undefined} onClick={event => {
              closeMenu();
              onSectionLink?.(event);
            }}>{label}</a>
          );
        })}
      </nav>
      <div className="mt-5 border-t border-line pt-5"><HeaderActions /></div>
    </dialog>
  </>;
}
