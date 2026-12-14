import { useContext, useState } from 'react';
import { BookOpen, ChevronDown, CircuitBoard, Clapperboard, Database, IdCard, Terminal, Wrench } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ThemeContext } from '../../context/ThemeState';
import { discoveries } from '../../hooks/useRickExploration';
import { BEYOND_CURVE_TRACK, RICK_THEME_TRACK } from '../../services/rickThemeMusic';
import { BEYOND_CURVE } from '../../data/rickDimensions';
import { resumeUrl } from '../../data/resume';
import perfil from '../../data/perfil.json';
import SceneBackdrop from './SceneBackdrop';
import { useReducedSceneMotion } from './sceneAssets';
import './rick-portfolio-extras.css';

function Fold({ icon: Icon, label, children, className = '', ...props }) {
  return <details className={`rick-fold ${className}`} {...props}>
    <summary>{Icon && <Icon size={16} aria-hidden="true" />}<span>{label}</span><ChevronDown className="rick-fold-arrow" size={15} aria-hidden="true" /></summary>
    <div className="rick-fold-body" data-rick-motion>{children}</div>
  </details>;
}

export function RickObjects({ onSectionLink }) {
  const { t } = useTranslation();
  return <Fold icon={Wrench} label={t('rick.extras.inspect')} className="rick-objects">
    <Fold icon={Database} label={t('rick.extras.objects.migration')}>
      <p>{t('rick.extras.objects.migrationInfo')} <a href="/?project=car-rental#projetos" onClick={onSectionLink}>ROTA</a></p>
    </Fold>
    <Fold icon={Terminal} label={t('rick.extras.objects.runner')}>
      <p>{t('rick.extras.objects.runnerInfo')} <a href="#laboratorio" onClick={onSectionLink}>{t('rick.extras.objects.lab')}</a></p>
    </Fold>
  </Fold>;
}

export function CitadelCredential() {
  const { t, i18n } = useTranslation();
  return <Fold icon={IdCard} label={t('rick.extras.credential')} className="citadel-credential">
    <strong className="citadel-credential-name">{perfil.nome}</strong>
    <p>{t('rick.extras.credentialFocus')}</p>
    <div className="rick-extra-links">
      <a href={`https://github.com/${perfil.github}`} target="_blank" rel="noopener noreferrer">GitHub</a>
      <a href={perfil.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
      <a href={resumeUrl(i18n.language)} download>{t('navbar.baixarCv')}</a>
    </div>
  </Fold>;
}

function DiscoveryJournal() {
  const { t } = useTranslation();
  const { progress, beyondUnlocked, enableExploration, resetExploration } = useContext(ThemeContext) ?? {};
  if (!progress) return null;
  const { enabled, found } = progress;
  return <Fold icon={BookOpen} label={t('rick.extras.discovery.title')}>
    <label className="rick-discovery-option">
      <input type="checkbox" checked={enabled} onChange={event => enableExploration(event.currentTarget.checked)} />
      {t('rick.extras.discovery.enable')}
    </label>
    <p>{t('rick.extras.discovery.local')}</p>
    {found.length > 0 ? <ul className="rick-discoveries">
      {discoveries.filter(id => found.includes(id)).map(id => <li key={id}>{t(id === BEYOND_CURVE ? 'rick.beyond.achievement' : `rick.extras.discovery.${id}`)}</li>)}
    </ul> : <p>{t('rick.extras.discovery.empty')}</p>}
    <button type="button" className="rick-extra-control" disabled={!found.length && !beyondUnlocked} onClick={event => {
      event.currentTarget.closest('details')?.querySelector('summary')?.focus({ preventScroll: true });
      resetExploration();
    }}>{t('rick.extras.discovery.reset')}</button>
  </Fold>;
}

function ReplayIntroductions() {
  const { t } = useTranslation();
  const { replayIntro, crossing, introScene, effectsPaused } = useContext(ThemeContext) ?? {};
  const reduced = useReducedSceneMotion() || effectsPaused;
  const [still, setStill] = useState(null);
  return <Fold icon={Clapperboard} label={t('rick.extras.replay.title')}>
    <div className="rick-extra-links">
      {['garage', 'citadel'].map(scene => <button type="button" key={scene} className="rick-extra-control"
        aria-disabled={crossing || Boolean(introScene)} aria-pressed={reduced ? still === scene : undefined} onClick={event => {
          if (crossing || introScene) return;
          if (reduced) setStill(previous => previous === scene ? null : scene);
          else replayIntro?.(scene, event.currentTarget);
        }}>{t(`rick.extras.replay.${scene}`)}</button>)}
    </div>
    {reduced && still && <figure className="rick-replay-preview">
      <SceneBackdrop scene={still === 'garage' ? 'garage' : 'dock'} className="rick-replay-still" />
      <figcaption>{t('rick.extras.replay.still', { scene: t(`rick.extras.replay.${still}`) })}</figcaption>
    </figure>}
  </Fold>;
}

export function RickExtraArchive() {
  const { t } = useTranslation();
  const { beyondUnlocked } = useContext(ThemeContext);
  return <Fold icon={CircuitBoard} label={t('rick.extras.title')} className="rick-extra-archive">
    <DiscoveryJournal />
    <ReplayIntroductions />
    <Fold label={t('rick.extras.credits.title')}>
      <ul className="rick-credits">
        <li>{t('rick.extras.credits.garage')}</li>
        <li>{t('rick.extras.credits.art')} <a href="/rick-assets/sources.json" target="_blank" rel="noopener noreferrer">{t('rick.extras.credits.sources')}</a></li>
        <li><a href={RICK_THEME_TRACK.source} target="_blank" rel="noopener noreferrer">{RICK_THEME_TRACK.title}</a> · {RICK_THEME_TRACK.artist}</li>
        {beyondUnlocked && <li>{BEYOND_CURVE_TRACK.title} · {BEYOND_CURVE_TRACK.artist}</li>}
      </ul>
      <p>{t('rick.extras.credits.implementation')}</p>
    </Fold>
  </Fold>;
}
