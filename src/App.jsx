import { lazy, Suspense, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import PortfolioPage from './pages/PortfolioPage';
import PortfolioIntro from './components/PortfolioIntro';
import AstraEntrance from './components/AstraEntrance';
import { RICK_INTRO_DURATION } from './motionPreferences';
import { useReducedSceneMotion } from './components/rick/sceneAssets';
import { AstraContext } from './context/AstraContext';
import useMobileViewport from './hooks/useMobileViewport';
import useMobileLayout from './hooks/useMobileLayout';
import { ThemeContext } from './context/ThemeContext';
import { useAssistantPersona } from './context/AssistantAppearanceContext';
import { createLaboratory } from './services/laboratory';
import { createAstraActionEngine } from './services/astraActionEngine';
import { clickedDialogBackdrop } from './services/dialogInteraction';
import { arcadeHref, isGame } from './arcade/catalog';
import perfil from './data/perfil.json';
import BeyondAchievement from './components/rick/BeyondAchievement';

const ChatPage = lazy(() => import('./pages/ChatPage'));
const projectIds = new Set(perfil.projetos.map(project => project.id));
const readRoute = () => {
  const { pathname, hash, search } = window.location;
  const params = new URLSearchParams(search);
  const project = params.get('project');
  const arcade = params.get('arcade');
  return { path: pathname.replace(/\/+$/, '') || '/', section: hash.slice(1),
    arcade: arcade === '1' || isGame(arcade) ? arcade : null, challenge: params.get('challenge') === '1',
    technology: hash === '#projetos' ? params.get('tech') : null,
    project: hash === '#projetos' && projectIds.has(project) ? project : null };
};

export default function App() {
  const { t, i18n } = useTranslation();
  const [route, setRoute] = useState(readRoute);
  const { path } = route;
  const { theme, setTheme, introScene, effectsPaused } = useContext(ThemeContext) ?? {};
  const reduced = useReducedSceneMotion();
  const [lab] = useState(() => createLaboratory({ uiLanguage: () => i18n.resolvedLanguage }));
  const [actions] = useState(() => createAstraActionEngine({ lab, projectIds }));
  const [labHandoff, setLabHandoff] = useState(null);
  const [introSeen, setIntroSeen] = useState(false);
  const [chatReady, setChatReady] = useState(false);
  const [opened, setOpened] = useState(false);
  const [started, setStarted] = useState(path === '/chat');
  const [chatDraft, setChatDraft] = useState(null);
  const dialog = useMobileViewport();
  const trigger = useRef(null);
  const scroll = useRef(0);
  const full = path === '/chat';
  const persona = useAssistantPersona(full ? 'full' : 'compact');
  const fullPersona = useAssistantPersona('full');
  const assistantName = persona?.name ?? 'Astra';
  const mobile = useMobileLayout();
  const skipIntro = mobile || (theme === 'rick-morty' && (effectsPaused || reduced));
  const showIntro = full && !introSeen && !skipIntro;
  const finishIntro = useCallback(() => setIntroSeen(true), []);
  useEffect(() => {
    if (full && skipIntro) finishIntro();
  }, [full, skipIntro, finishIntro]);
  const portfolioVisited = useRef(!full);
  if (!full) portfolioVisited.current = true;
  const close = () => { dialog.current?.close(); setOpened(false); };
  const syncRoute = useCallback(() => setRoute(readRoute()), []);
  const navigate = (url, smoothSection = false) => {
    if (url !== window.location.pathname + window.location.search + window.location.hash) window.history.pushState({}, '', url);
    setRoute({ ...readRoute(), smoothSection });
  };
  const followSectionLink = event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = new URL(event.currentTarget.href);
    // A fragment-only link inherits the current query string from the browser.
    if (event.currentTarget.getAttribute('href')?.startsWith('#')) target.searchParams.delete('project');
    event.preventDefault();
    navigate(target.pathname + target.search + target.hash, true);
  };
  const openFull = event => {
    event?.preventDefault();
    dialog.current?.close();
    setOpened(false);
    setStarted(true);
    navigate('/chat');
  };
  const trapFocus = event => {
    if (full || event.key !== 'Tab' || event.defaultPrevented || event.target.closest('dialog') !== dialog.current) return;
    const controls = [...dialog.current.querySelectorAll('a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), [tabindex="0"]')]
      .filter(node => node.getClientRects().length && !node.closest('[hidden]'));
    const first = controls[0];
    const last = controls.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
  };
  const openAstra = (event, draft) => {
    event?.preventDefault();
    trigger.current = event?.currentTarget || document.activeElement;
    scroll.current = window.scrollY;
    setChatDraft(draft ? { text: draft } : null);
    setStarted(true);
    setOpened(true);
  };
  useEffect(() => {
    const update = () => { syncRoute(); setOpened(false); };
    window.addEventListener('popstate', update);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', update);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, [syncRoute]);
  useEffect(() => () => lab.destroy(), [lab]);
  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    node.close();
    if (full) { node.show(); setStarted(true); }
    else if (opened) node.showModal();
    if (!opened || full) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
      window.scrollTo({ top: scroll.current, behavior: 'instant' });
      trigger.current?.focus({ preventScroll: true });
    };
  }, [full, opened]);
  useEffect(() => {
    if (!full || showIntro || !chatReady || route.arcade) return;
    if (!window.matchMedia('(pointer: coarse)').matches) document.getElementById('chat-input')?.focus({ preventScroll: true });
  }, [full, showIntro, chatReady, route.arcade]);
  useEffect(() => {
    if (route.path !== '/' || route.project || !route.section) return;
    const frame = requestAnimationFrame(() => {
      const node = document.getElementById(route.section);
      if (!node) return;
      const smooth = route.smoothSection && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      node.scrollIntoView({ behavior: smooth ? 'smooth' : 'instant' });
      if (!node.hasAttribute('tabindex')) node.setAttribute('tabindex', '-1');
      node.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [route]);
  const selectSection = section => {
    if (section === 'full') return openFull();
    const id = ({ projects: 'projetos', skills: 'habilidades', proficiency: 'habilidades', contact: 'contato', about: 'sobre' })[section] || section;
    close();
    navigate('/#' + id);
  };
  const actionUi = {
    navigate: selectSection, setTheme, setLanguage: language => i18n.changeLanguage(language),
    openFull: () => { if (readRoute().path === '/chat') return false; openFull(); return true; },
    openProject: id => { close(); navigate('/?project=' + encodeURIComponent(id) + '#projetos'); },
  };
  const openArcade = (game, challenge) => {
    if (!full) dialog.current?.close();
    setOpened(false);
    setStarted(true);
    navigate(arcadeHref(game, challenge));
  };
  if (!['/', '/chat'].includes(path)) return <main className="route-loading"><h1>404</h1><a href="/">{t("interface.App.backToPortfolio")}</a></main>;
  return <AstraContext.Provider value={{ lab, actions, labHandoff, setLabHandoff, actionUi,
    openAstra, openFull, returnPortfolio: event => { event.preventDefault(); close(); navigate('/'); } }}>
    <div hidden={full} inert={Boolean(introScene)}>{portfolioVisited.current && <PortfolioIntro><PortfolioPage visible={!full} activeSection={route.section || 'inicio'} projectFocus={route.project || route.technology ? route : null} onSectionLink={followSectionLink} /></PortfolioIntro>}
      {!full && !opened && <BeyondAchievement />}
    </div>
    <dialog inert={showIntro || Boolean(introScene)} style={showIntro ? { visibility: 'hidden' } : undefined} ref={dialog} role={full ? 'main' : undefined} className={`astra-shell ${full ? 'astra-shell-full' : 'astra-shell-modal'}`} aria-label={persona ? (t("interface.App.conversationWith", { v1: assistantName })) : (t("interface.App.astraConversation"))} onCancel={() => setOpened(false)} onKeyDown={trapFocus}
      onClick={event => { if (!full && opened && clickedDialogBackdrop(event)) close(); }}>
      <div className="astra-toolbar" hidden={full}>
        {full ? <a href="/" onClick={event => { event.preventDefault(); close(); navigate('/'); }}>{t("interface.App.portfolio")}</a> : <a href="/chat" onClick={openFull}>{fullPersona ? (t("interface.App.open", { v1: fullPersona.name })) : (t("interface.App.openFullAstra"))}</a>}
        {!full && <button autoFocus onClick={close} aria-label={t("interface.App.close", { v1: assistantName })}>✕</button>}
      </div>
      {started && <Suspense fallback={<p className="astra-loading" role="status">{t('rick.assistant.opening', { name: assistantName })}</p>}><ChatPage onReady={setChatReady} modal={!full} visible={full ? !showIntro : opened} onSelectSection={selectSection} draft={chatDraft}
        arcade={full ? route.arcade : null} arcadeChallenge={route.challenge} onOpenArcade={openArcade} onCloseArcade={() => navigate('/chat')} /></Suspense>}
      {(full || opened) && <BeyondAchievement />}
    </dialog>
    {showIntro && <AstraEntrance duration={theme === 'rick-morty' ? RICK_INTRO_DURATION.astra : 1600} onFinish={finishIntro} />}
  </AstraContext.Provider>;
}
