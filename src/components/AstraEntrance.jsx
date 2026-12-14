import { useContext, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useAstra } from '../context/AstraContext';
import './AstraEntrance.css';
import useEntranceInteraction from '../hooks/useEntranceInteraction';
import AstraAvatar from './AstraAvatar';
import { useAssistantPersona } from '../context/AssistantAppearanceContext';
import { ThemeContext } from '../context/ThemeState';
import RelayDial from './rick/RelayDial';

export default function AstraEntrance({ onFinish, duration = 1600 }) {
  const persona = useAssistantPersona('full');
  const { theme, dimension } = useContext(ThemeContext);
  const { t } = useTranslation();
  const interaction = useEntranceInteraction();
  const { returnPortfolio } = useAstra();
  const skipButton = useRef(null);

  useEffect(() => {
    skipButton.current.focus({ preventScroll: true });
    const timer = setTimeout(onFinish, duration);
    const skip = event => { if (event.key === 'Escape') onFinish(); };
    window.addEventListener('keydown', skip);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', skip);
    };
  }, [onFinish, duration]);

  return (
    <main {...interaction} className="astra-entrance"
      style={theme === 'rick-morty' ? { '--relay-duration': `${duration}ms` } : undefined}>
      <div className="astra-entrance-grid" aria-hidden="true" />
      <header className="astra-entrance-top"><span>Gustavo Ryan<span>.ai</span></span><span>{t('portal.portfolio').toUpperCase()} / {persona?.name ?? 'ASTRA'}</span></header>
      <div className="astra-entrance-word" data-persona={persona?.id} aria-hidden="true">{persona?.name ?? 'ASTRA'}</div>
      <section className="astra-entrance-panel" aria-labelledby="astra-entrance-title">
        <div className="astra-entrance-avatar">
          <AstraAvatar surface="full" width="80" height="80" />
          {theme === 'rick-morty' && <RelayDial dimension={dimension} />}
        </div>
        <span className="astra-entrance-label">{t("interface.AstraEntrance.aNewPerspective")}</span>
        <h1 id="astra-entrance-title">{persona ? t(`${persona.key}.entrance`, { defaultValue: persona.intro }) : <>{t("interface.AstraEntrance.meetTheMindBehind")}<br />{t("interface.AstraEntrance.theExperience")}</>}</h1>
        {!persona && <p>{t("interface.AstraEntrance.projectsIdeasAndTheJourneyLetsTalk")}</p>}
        <div className="astra-entrance-status" role="status"><span />{persona ? (t("interface.AstraEntrance.openingYourConversationWith", { v1: persona.name })) : (t("interface.AstraEntrance.openingYourConversationWithAstra"))}</div>
        <div className="astra-entrance-line" aria-hidden="true" />
      </section>
      <footer className="astra-entrance-bottom"><a href="/" onClick={returnPortfolio}>← {t("interface.AstraEntrance.portfolio")}</a><button ref={skipButton} type="button" onClick={onFinish}>{t("interface.AstraEntrance.skipAnimation")} ↗</button></footer>
    </main>
  );
}
