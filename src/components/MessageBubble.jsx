// src/components/MessageBubble.jsx
import { lazy, memo, Suspense, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, Copy, Sparkles, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { languages, supportedLanguage } from '../i18n/languages.js';
import AstraAvatar from './AstraAvatar';
import { useAssistantPersona } from '../context/AssistantAppearanceContext';
import { ASTRA_PERSONA_ID } from '../data/assistantPersonas';
import SpotifyCard from './SpotifyCard';
import GithubCard from './GithubCard';
import StatsCard from './StatsCard';
import WakaTimeCard from './WakaTimeCard';
import CanvasCard from './CanvasCard';
import GaloCard from './GaloCard';
import ContactSection from './ContactSection';
import ProjectsCard from './ProjectsCard';
import SkillsProficiencyCard from './SkillsProficiencyCard';
import ExperienceCard from './ExperienceCard';
import RepositoriesCard from './RepositoriesCards';
import GithubActivityCard from './GithubActivityCard';
import GithubLanguagesCard from './GithubLanguagesCard';
import ChessCard, { ChessGame } from './ChessCard';
import LiveDataNotice from './LiveDataNotice';
import { CARD_SOURCES, mergeLiveContext } from '../services/liveContext';

import { translateMessage } from '../services/api';
import FullAstraCardLink from './FullAstraCardLink';
import { DESIGN_SYSTEM_CARD } from '../data/designSystem';

const ResumeCard = lazy(() => import('./ResumeCard'));
const DesignSystemCard = lazy(() => import('./DesignSystemCard'));
const ChessReplay = lazy(() => import('./ChessReplay'));

// Tags fixas que viram cards. Esta é a única lista: a regex abaixo é derivada dela.
const cards = {
  [DESIGN_SYSTEM_CARD]: DesignSystemCard,
  '[RESUME_CARD]': ResumeCard,
  '[SPOTIFY_CARD]': SpotifyCard,
  '[GITHUB_CARD]': GithubCard,
  '[WAKATIME_CARD]': WakaTimeCard,
  '[STATS_CARD]': StatsCard,
  '[CANVAS_CARD]': CanvasCard,
  '[CONTACT_FORM]': ContactSection,
  '[PROJECTS_CARD]': ProjectsCard,
  '[SKILLS_CARD]': SkillsProficiencyCard,
  '[EXPERIENCE_CARD]': ExperienceCard,
  '[REPOSITORIES_CARD]': RepositoriesCard,
  '[GITHUB_ACTIVITY_CARD]': GithubActivityCard,
  '[GITHUB_LANGUAGES_CARD]': GithubLanguagesCard,
  '[CHESS_CARD]': ChessCard,
  '[CHESS_GAME]': ChessGame,
  '[CHESS_REPLAY]': ChessReplay,
};

// [GALO_CARD], [GALO_CARD:5] ou [GALO_CARD:ALL]; sem número mostra 3 jogos
const GALO_TAG = /^\[GALO_CARD(?::(\d+|ALL))?\]$/;
const GALO_PATTERN = '\\[GALO_CARD(?::(?:\\d+|ALL))?\\]';

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// A marker inside a code example is text, not an instruction to show a card.
const CARD_OR_CODE = new RegExp(['```[\\s\\S]*?```', '`[^`\\n]+`', ...Object.keys(cards).map(escapeRegExp), GALO_PATTERN].join('|'), 'g');

// Bloco de código cercado por ``` (com linguagem opcional)
const FENCE = /```([\w+-]*)[ \t]*\n([\s\S]*?)```/g;
// Código inline `assim`, negrito **assim**
const INLINE = /(`[^`\n]+`|\*\*[^\n]+?\*\*|\[[^\]\n]+\]\(https?:\/\/[^\s)]+\))/;
const BULLET = /^\s*[-*•]\s+/;

// Tokens do design system Alvinegro + Azul.
// Temas via variantes `dark:` (a classe `dark` é aplicada em <html> pelo ThemeProvider):
// o bubble não assina o contexto e o memo evita re-render na troca de tema.
const UI = {
  bold: 'font-bold text-ink',
  bullet: 'bg-accent',
  userAvatar: 'border-line bg-panel-soft text-ink',
  errorIcon: 'text-red-600 dark:text-red-400',
};

const INLINE_CODE = 'rounded bg-[#0A0A0A] px-1.5 py-0.5 font-mono text-[0.85em] text-white';
const FONT_MONO = "'JetBrains Mono', 'Fira Code', ui-monospace, monospace";

// Mesma lógica de antes: [TAG] vira card; resto é texto
function resolveCard(tag) {
  const galo = GALO_TAG.exec(tag);
  if (galo) {
    const limit = galo[1] === undefined ? 3 : galo[1] === 'ALL' ? null : Number(galo[1]);
    return { Component: GaloCard, limit };
  }
  const Component = cards[tag];
  return Component ? { Component, limit: undefined } : null;
}

// Texto e cards, em ordem. Quebras de linha encostadas num card são removidas.
function splitMessage(text) {
  const segments = [];
  let start = 0;
  for (const match of text.matchAll(CARD_OR_CODE)) {
    const [tag] = match;
    if (tag.startsWith('`')) continue;
    const value = text.slice(start, match.index).replace(/^\n+|\n+$/g, '');
    if (value) segments.push({ type: 'text', value });
    segments.push({ type: 'card', tag });
    start = match.index + tag.length;
  }
  const tail = text.slice(start).replace(/^\n+/, '');
  if (tail) segments.push({ type: 'text', value: tail });
  return segments;
}

function compactCardMode(tag) {
  if (tag === DESIGN_SYSTEM_CARD) return 'inline';
  const source = CARD_SOURCES[tag.slice(1, -1).split(':')[0]];
  if (source === 'github' || source === 'wakatime') return 'inline';
  if (tag === '[PROJECTS_CARD]') return 'projects';
  if (tag === '[SKILLS_CARD]') return 'skills';
  return 'full';
}

// Separa blocos de código cercados do texto comum
function parseBlocks(text) {
  const blocks = [];
  let last = 0;
  for (const match of text.matchAll(FENCE)) {
    if (match.index > last) blocks.push({ type: 'text', value: text.slice(last, match.index) });
    blocks.push({ type: 'code', lang: match[1], value: match[2].replace(/\n$/, '') });
    last = match.index + match[0].length;
  }
  if (last < text.length) blocks.push({ type: 'text', value: text.slice(last) });

  return blocks
    .map((block) => (block.type === 'text' ? { ...block, value: block.value.replace(/^\n+|\n+$/g, '') } : block))
    .filter((block) => block.type === 'code' || block.value.trim());
}

// Negrito e código inline dentro de um trecho. Índices ímpares são sempre os trechos marcados.
function renderInline(text, boldClass) {
  return text.split(new RegExp(INLINE.source, 'g')).map((piece, index) => {
    if (!piece) return null;
    if (index % 2 === 0) return piece;
    if (piece.startsWith('`')) return <code key={index} className={INLINE_CODE}>{piece.slice(1, -1)}</code>;
    const link = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(piece);
    if (link) return <a key={index} href={link[2]} target="_blank" rel="noreferrer" className="underline text-[var(--accent)]">{link[1]}</a>;
    return <strong key={index} className={boldClass}>{piece.slice(2, -2)}</strong>;
  });
}

// Parágrafos e listas
function renderText(value, ui, keyPrefix) {
  return value.split(/\n{2,}/).map((para, p) => {
    const lines = para.split('\n').filter((line) => line.trim());
    if (!lines.length) return null;
    const key = `${keyPrefix}-${p}`;

    if (lines.every((line) => BULLET.test(line))) {
      return (
        <ul key={key} className="my-3 space-y-2">
          {lines.map((line, i) => (
            <li key={i} className="flex gap-3 text-[15px] leading-relaxed">
              <span aria-hidden="true" className={`mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full ${ui.bullet}`} />
              <span className="min-w-0 break-words">{renderInline(line.replace(BULLET, ''), ui.bold)}</span>
            </li>
          ))}
        </ul>
      );
    }

    return (
      <p key={key} className="my-3 whitespace-pre-wrap break-words text-[15px] leading-relaxed first:mt-0 last:mb-0">
        {renderInline(para, ui.bold)}
      </p>
    );
  });
}

// Bloco de código: fundo #0A0A0A, texto branco, monoespaçado, nos dois temas
function CodeBlock({ lang, code }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard indisponível: o usuário ainda pode selecionar o texto
    }
  };

  return (
    <div className="my-4 overflow-hidden rounded-xl border border-white/10 bg-[#0A0A0A]">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2">
        <span className="font-mono text-xs uppercase tracking-wider text-zinc-400" style={{ fontFamily: FONT_MONO }}>
          {lang || 'code'}
        </span>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? t('chat.codeCopiedLabel') : t('chat.copyCodeLabel')}
          className="flex items-center gap-1.5 rounded px-2 py-1 font-mono text-xs text-zinc-400 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400/60"
          style={{ fontFamily: FONT_MONO }}
        >
          {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
          {copied ? t('chat.codeCopiedAction') : t('chat.copyCodeAction')}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 text-[13px] leading-relaxed text-white" style={{ fontFamily: FONT_MONO }}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function Avatar({ isUser, children }) {
  return (
    <div
      aria-hidden="true"
      className={`mt-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border ${isUser ? UI.userAvatar : 'avatar-astra'}`}
    >
      {children}
    </div>
  );
}

const legacyAuthor = { personaId: ASTRA_PERSONA_ID };

function MessageBubble({ message, liveContext = {}, refreshing = [], onRefresh, onSelectSection, onViewFull, compact = false, active = true, children }) {
  const author = message.id === 'welcome' ? undefined : message.author ?? legacyAuthor;
  const persona = useAssistantPersona(undefined, author);
  const { t, i18n } = useTranslation();
  const uiLanguage = supportedLanguage(i18n.language) ?? 'pt';
  const ui = UI;
  const isUser = message?.sender === 'user';
  const isError = message?.tone === 'error';
  const original = message?.text || '';
  const sourceLanguage = supportedLanguage(message?.lang) ?? 'pt';
  const canTranslate = !isUser && message.id !== 'welcome' && !message.degraded && !message.chessReplay
    && original !== DESIGN_SYSTEM_CARD && sourceLanguage !== uiLanguage;
  const [translations, setTranslations] = useState({});
  const [requestedLanguage, setRequestedLanguage] = useState(null);
  const [failedLanguage, setFailedLanguage] = useState(null);
  const translating = canTranslate && requestedLanguage === uiLanguage && !translations[uiLanguage];
  useEffect(() => {
    if (!translating) return;
    let active = true;
    translateMessage(original, uiLanguage).then(text => {
      if (active) setTranslations(previous => ({ ...previous, [uiLanguage]: text }));
    }).catch(() => {
      if (active) { setFailedLanguage(uiLanguage); setRequestedLanguage(null); }
    });
    return () => { active = false; };
  }, [original, uiLanguage, translating]);
  const translation = canTranslate ? translations[uiLanguage] : null;
  const text = translation || original;
  const textLang = languages[translation ? uiLanguage : sourceLanguage].tag;

  const segments = useMemo(() => (isUser ? [] : message.degraded ? [{ type: 'text', value: text }] : splitMessage(text)), [isUser, message.degraded, text]);
  const context = useMemo(() => mergeLiveContext(message?.context, liveContext), [message?.context, liveContext]);
  const hasCards = segments.some(segment => segment.type === 'card');
  const hasShareableCards = hasCards && segments.some(segment => segment.type === 'card' && segment.tag !== DESIGN_SYSTEM_CARD);
  const hasFullOnlyCard = compact && segments.some(segment => segment.type === 'card' && compactCardMode(segment.tag) === 'full');

  if (isUser) {
    return (
      <div className="my-2 flex w-full justify-end gap-3">
        <div className="ml-auto min-w-0 max-w-[calc(100%-3.25rem)]">
          <div className="chat-bubble chat-bubble--user">
            <p lang={textLang} className="whitespace-pre-wrap break-words text-[15px] font-medium leading-relaxed">{renderInline(text, 'font-bold')}</p>
          </div>
        </div>
        <Avatar isUser>
          <User className="h-[18px] w-[18px]" aria-hidden="true" />
        </Avatar>
      </div>
    );
  }

  return (
    <div className={`my-2 flex w-full justify-start gap-3 ${hasCards ? 'message-row-with-cards' : ''}`}>
      <Avatar>
        {isError
          ? <AlertTriangle className={`h-[18px] w-[18px] ${ui.errorIcon}`} aria-hidden="true" />
          : <AstraAvatar author={author} />}
      </Avatar>

      <div className={hasCards ? 'message-content message-with-cards' : 'message-content'}>
        {(!isError || message.author) && (
          <div className="astra-label">
            <span lang={languages[supportedLanguage(author?.language) ?? sourceLanguage].tag}>{persona?.name ?? 'Astra'}</span>
            {message.model && <span className="dim-tag">{message.model}</span>}
          </div>
        )}
        {(translating || failedLanguage === uiLanguage) && <p role="status" className="text-xs text-muted">
          {i18n.t(translating ? 'chat.translating' : 'chat.translationFailed')}
        </p>}
        {canTranslate && !translation && <button type="button" className="text-link text-xs" disabled={translating}
          onClick={() => { setFailedLanguage(null); setRequestedLanguage(uiLanguage); }}>{i18n.t('chat.translateReply')}</button>}
        {hasFullOnlyCard && <p className="text-sm text-muted">{i18n.t('chat.surface.fullOnlyCard')}</p>}
        {compact && hasShareableCards && <FullAstraCardLink onOpen={onViewFull ? () => onViewFull(message.id) : undefined} />}
        {message.chessReplay?.invalid && <p role="alert" className="text-sm text-ink">{i18n.t('chat.chessReplay.invalid')}</p>}

        {segments.map((segment, index) => {
          if (segment.type === 'text') {
            return (
              <div key={index} lang={textLang} role={isError ? 'alert' : undefined}
                className={`chat-bubble ${isError ? 'chat-bubble--error' : 'chat-bubble--astra'}`}>
                {parseBlocks(segment.value).map((block, bi) =>
                  block.type === 'code'
                    ? <CodeBlock key={`${index}-${bi}`} lang={block.lang} code={block.value} />
                    : <div key={`${index}-${bi}`}>{renderText(block.value, ui, `${index}-${bi}`)}</div>,
                )}
              </div>
            );
          }

          const card = resolveCard(segment.tag);
          if (!card) return <span key={index}>{segment.tag}</span>;

          const { Component, limit } = card;
          if (Component === ChessReplay && !message.chessReplay) return null;
          const source = CARD_SOURCES[segment.tag.slice(1, -1).split(':')[0]];
          const target = compact ? compactCardMode(segment.tag) : 'inline';
          if (target !== 'inline') {
            if (target === 'full') return null;
            return <button key={index} className="chip chip--accent" onClick={() => onSelectSection?.(target)}>{target === 'projects' ? (t("interface.MessageBubble.exploreProjects")) : (t("interface.MessageBubble.exploreSkills"))}</button>;
          }
          const data = context[source];
          return (
            <section className="message-card" key={index}>
              {source && <LiveDataNotice data={data} pending={refreshing.includes(source)}
                onRetry={onRefresh ? () => onRefresh([source], true) : undefined} lang={uiLanguage} />}
              <Suspense fallback={<p role="status">{i18n.t('resume.loading')}</p>}>
                {(!source || data?.status === 'ok') && (Component === ProjectsCard
                  ? <ProjectsCard preview onViewAll={() => onSelectSection?.('projects')} />
                  : Component === ChessReplay
                    ? <ChessReplay initialReplay={message.chessReplay.game} active={active} />
                    : <Component context={context} lang={uiLanguage} limit={limit} />)}
              </Suspense>
            </section>
          );
        })}
        {children}
      </div>
    </div>
  );
}

export default memo(MessageBubble);
