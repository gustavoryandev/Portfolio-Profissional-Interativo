import { useContext, useRef, useSyncExternalStore } from 'react';
import { useTranslation } from 'react-i18next';
import { ThemeContext } from '../context/ThemeContext';
import AstraAvatar from './AstraAvatar';
import { useAssistantPersona } from '../context/AssistantAppearanceContext';
import AssistantPortrait from './rick/AssistantPortrait';
import RelayDial from './rick/RelayDial';
import { useReducedSceneMotion } from './rick/sceneAssets';
import useCharacterActivity from './rick/useCharacterActivity';
import './rick/relay.css';
import './rick/control-motion.css';

const noSubscribe = () => () => {};

export default function DimensionAstraSignal({ performance }) {
  const { theme, dimension, eggMessage, effectsPaused } = useContext(ThemeContext) ?? {};
  const { t } = useTranslation();
  const persona = useAssistantPersona();
  if (theme !== 'rick-morty') return null;
  return <Signal dimension={dimension} eggMessage={eggMessage} effectsPaused={effectsPaused}
    persona={persona} performance={performance} t={t} />;
}

function Signal({ dimension, eggMessage, effectsPaused, persona, performance, t }) {
  const ref = useRef(null);
  const reduced = useReducedSceneMotion();
  const active = useCharacterActivity(ref, !reduced && !effectsPaused && performance?.visible !== false);
  // Subscribe once, to the transition from waiting to speaking. Token by
  // token updates stay in StreamingReply and cannot restart the animation.
  const buffer = active ? performance?.streaming?.buffer : null;
  const hasText = useSyncExternalStore(buffer?.subscribe ?? noSubscribe,
    () => Boolean(buffer && buffer.getSnapshot().text), () => false);
  const state = performance?.loading ? (hasText ? 'speaking' : 'processing')
    : performance?.typing || performance?.focused ? 'listening' : 'idle';
  const fallback = t(dimension === 'corrupted' ? 'rick.citadelSignal' : 'rick.garageSignal');
  const signal = persona ? t(`rick.${persona.id}.signal`, { defaultValue: fallback }) : fallback;
  const message = eggMessage ? t(eggMessage) : !performance && persona
    ? t(`rick.${persona.id}.portfolioSignal`, { defaultValue: signal }) : signal;
  return <div ref={ref} className="dimension-astra-signal" role="status" aria-live="polite" data-active={active} data-relay={state}>
    <span key={dimension} className="relay-portrait" data-rick-motion>
      {performance && persona
        ? <AssistantPortrait persona={persona} {...performance} visible={active} hasText={hasText} />
        : <AstraAvatar width="36" height="36" />}
      <RelayDial dimension={dimension} />
    </span>
    <p><strong>{persona?.name ?? 'Astra'}
      <svg key={eggMessage} className="relay-scope" data-rick-motion aria-hidden="true" viewBox="0 0 54 12" fill="none" stroke="currentColor">
        <path d="M0 6h10l2 -2 3 4 3 -7 4 10 3 -6 2 1h7l2 -4 4 8 2 -4h12" pathLength="100" />
      </svg>
    </strong><span>{message}</span></p>
  </div>;
}
