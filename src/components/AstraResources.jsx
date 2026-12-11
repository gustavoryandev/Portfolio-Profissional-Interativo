import { languageIds, languageIndex, languages } from '../i18n/languages.js';
import { useAssistantPersona } from '../context/AssistantAppearanceContext';
import { useLayoutEffect, useRef } from 'react';
import {
  BarChart3, Clock, Code2, Compass, FileCode2, Folder, Gamepad2, Github, GraduationCap, Headphones, Info, Layers,
  Languages, Maximize2, Palette, Pencil, Play, RotateCcw, Sparkles, Square, Swords, Terminal, Trophy, UserRound, X,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { gameIds, games } from '../arcade/catalog';
import { DESIGN_SYSTEM_ACTION } from '../data/designSystem';
import { clickedDialogBackdrop } from '../services/dialogInteraction';

export const ASTRA_RESOURCES_ID = 'astra-resources';
const MOBILE_DRAWER = '(max-width: 959px)';

const identifyVersion = ['identifyVersion', Info];
const openFullVersion = ['openFullVersion', Maximize2, [{ type: 'astra.openFull' }]];
const portfolioActions = [
  ['designSystem', Layers, [DESIGN_SYSTEM_ACTION]],
  ['navigate', Compass, [{ type: 'navigate', target: 'sobre' }]],
  ['openProject', Folder, [{ type: 'project.open', target: 'academia' }]],
  ['askProject', Sparkles, [{ type: 'navigate', target: 'projetos' }]],
  ['theme', Palette, [{ type: 'theme.set', target: 'aurora' }]],
  ['language', Languages, lang => [{ type: 'language.set', target: languageIds[(languageIndex(lang) + 1) % languageIds.length] }]],
  ['metrics', BarChart3, [{ type: 'metrics.open', target: 'all' }]],
];
const labActions = [
  ['labOpen', Terminal, [{ type: 'navigate', target: 'laboratorio' }]],
  ['labExample', FileCode2, [
    { type: 'lab.language', target: 'python' }, { type: 'lab.example', target: 'bro-fit' },
    { type: 'navigate', target: 'laboratorio' },
  ]],
  ['labAnalyze', Code2, [{ type: 'lab.read', target: 'both' }]],
  ['labEdit', Pencil, [{ type: 'lab.read', target: 'code' }]],
  ['labRun', Play, [{ type: 'lab.run' }]],
  ['labStop', Square, [{ type: 'lab.stop' }]],
  ['labReset', RotateCcw, [{ type: 'lab.reset' }]],
];
const integrations = [
  ['about', UserRound],
  ['projects', Folder],
  ['skills', Code2],
  ['github', Github],
  ['wakatime', Clock],
  ['chessGame', Swords],
  ['chessReplay', BarChart3],
  ['chessRating', Trophy],
  ['spotify', Headphones],
  ['canvas', GraduationCap],
  ['galo', Trophy],
];

export default function AstraResources({ open, compact, disabled, triggerRef, onClose, onPick }) {
  const { t, i18n } = useTranslation();
  const persona = useAssistantPersona();
  const fullPersona = useAssistantPersona('full');
  const language = i18n.resolvedLanguage;
  const panelRef = useRef(null);
  const closeRef = useRef(null);
  const drawerRef = useRef(false);
  const restoreFocus = useRef(true);
  const closeHandler = useRef(onClose);
  useLayoutEffect(() => { closeHandler.current = onClose; }, [onClose]);

  useLayoutEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const trigger = triggerRef.current;
    restoreFocus.current = true;
    const viewport = window.matchMedia(MOBILE_DRAWER);

    const showPanel = () => {
      drawerRef.current = compact || viewport.matches;
      if (panel.open) panel.close();
      if (drawerRef.current) panel.showModal();
      else panel.show();
      closeRef.current.focus({ preventScroll: true });
    };

    showPanel();
    const dismissOutside = event => {
      if (drawerRef.current || panel.contains(event.target) || trigger?.contains(event.target)) return;
      restoreFocus.current = false;
      closeHandler.current();
    };
    document.addEventListener('click', dismissOutside, true);
    viewport.addEventListener('change', showPanel);
    return () => {
      document.removeEventListener('click', dismissOutside, true);
      viewport.removeEventListener('change', showPanel);
      panel.close();
      if (restoreFocus.current && trigger?.isConnected && !trigger.closest('[hidden]')) trigger.focus({ preventScroll: true });
    };
  }, [open, compact, triggerRef]);

  const handleKey = event => {
    if (!drawerRef.current || event.key !== 'Tab') return;
    const buttons = panelRef.current.querySelectorAll('button:not(:disabled)');
    const first = buttons[0];
    const last = buttons[buttons.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const handlePick = (prompt, actions, arcadeShortcut) => {
    if (drawerRef.current || actions || arcadeShortcut || prompt === '/pgn') onClose();
    else closeRef.current.focus({ preventScroll: true });
    onPick(prompt, actions, arcadeShortcut);
  };
  const arcadeItems = [
    compact ? ['arcadeBrowse', Gamepad2, null, { info: 'catalog' }] : ['arcadeOpen', Gamepad2, null, { type: 'arcade.open' }],
    ['arcadeRecords', Trophy, null, { info: 'records' }],
    ...gameIds.map(game => ['arcade-' + game, Gamepad2, null, { info: 'help', game }]),
  ];
  const groups = [
    ['versions', compact ? [identifyVersion, openFullVersion] : [identifyVersion]],
    compact ? ['arcade', arcadeItems] : ['integrations', integrations],
    ['portfolio', portfolioActions],
    ['laboratory', labActions],
    ...(compact ? [] : [['arcade', arcadeItems]]),
  ];

  return (
    <dialog id={ASTRA_RESOURCES_ID} ref={panelRef} className="astra-resources"
      aria-labelledby="astra-resources-title"
      onCancel={event => { event.preventDefault(); event.stopPropagation(); onClose(); }}
      onClick={event => { if (drawerRef.current && clickedDialogBackdrop(event)) onClose(); }}
      onKeyDown={handleKey}>
      <header className="astra-resources-header">
        <h3 id="astra-resources-title">{persona ? t('rick.assistant.resources', { name: persona.name }) : t('chat.resources.title')}</h3>
        <button ref={closeRef} type="button" className="icon-button astra-resources-close"
          aria-label={t('chat.resources.close')} onClick={onClose}>
          <X size={17} aria-hidden="true" />
        </button>
      </header>
      <div className="astra-resources-body custom-scrollbar">
        <p className="astra-resources-note">{t('chat.resources.note')}</p>
        {groups.map(([group, items]) => <section className="astra-resources-group" key={group} aria-labelledby={`astra-resources-${group}`}>
          <h4 id={`astra-resources-${group}`}>{persona && group === 'versions' ? t('rick.assistant.versions') : persona && group === 'arcade' ? `${persona.name} Arcade` : t(`chat.resources.groups.${group}`)}</h4>
          {compact && group === 'versions' && <p className="astra-resources-note">{persona ? t('rick.assistant.handoff', { name: fullPersona.name }) : t('chat.resources.cardHandoff')}</p>}
          {group === 'arcade' && <p className="astra-resources-note">{t(compact ? 'chat.resources.arcadeCompact' : 'chat.resources.arcadeFull')}</p>}
          <ul className="astra-resources-list">
            {items.map(([key, Icon, action, arcadeShortcut]) => {
              const game = games[arcadeShortcut?.game];
              const selectedActions = typeof action === 'function' ? action(language) : action;
              const nextLanguage = key === 'language' ? selectedActions[0].target : null;
              let { title, description, prompt } = game ? {
                title: game.name,
                description: game.description[languageIndex(language)],
                prompt: t('chat.resources.arcadeGuide', { game: game.name }),
              } : t(`chat.resources.items.${key}`, { returnObjects: true });
              if (nextLanguage) title = prompt = t('chat.resources.languageTarget', { language: languages[nextLanguage].name });
              if (persona) {
                if (key === 'openFullVersion') title = t('rick.assistant.openFull', { name: fullPersona.name });
                if (key === 'identifyVersion') description = t('rick.assistant.identify');
                if (key === 'askProject') description = t('rick.assistant.askProject');
                if (key === 'language') description = t('rick.assistant.language');
                if (key === 'arcadeBrowse') description = t('rick.assistant.handoff', { name: fullPersona.name });
              }
              return (
                <li key={key}>
                  <button type="button" className="astra-resource" disabled={disabled}
                    aria-labelledby={`astra-resource-${key}`} aria-describedby={`astra-resource-${key}-description`}
                    title={prompt} onClick={() => handlePick(prompt, selectedActions, arcadeShortcut)}>
                    <Icon size={17} aria-hidden="true" />
                    <span>
                      <strong id={`astra-resource-${key}`}>{title}</strong>
                      <span id={`astra-resource-${key}-description`}>{description}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>)}
      </div>
    </dialog>
  );
}
