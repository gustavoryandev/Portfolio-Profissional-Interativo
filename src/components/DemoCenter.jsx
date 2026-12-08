import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight, Cctv, ChevronDown, ChevronLeft, ChevronRight, Monitor, Radio, SatelliteDish, Tv, X } from 'lucide-react';
import { captureFor, demoChannels, demoSandbox, frameUrl } from '../data/demoChannels';
import { demoPresentation } from '../data/demoPresentation';
import OptionMenu from './OptionMenu';
import './demo-center.css';

const icons = { garage: Tv, citadel: Radio, beyond: SatelliteDish, bank: Cctv, monitor: Monitor, arena: Tv, showcase: Monitor };

function DemoScreen({ project, title, interactive, onFallback, externalLink }) {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(interactive);
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => {
    if (!interactive) return;
    const offline = () => onFallback('offline');
    const policy = event => {
      if (event.effectiveDirective === 'frame-src' && event.disposition === 'enforce' &&
          event.blockedURI?.startsWith(new URL(project.demoUrl).origin)) onFallback('blocked');
    };
    if (!navigator.onLine) { offline(); return; }
    const check = new AbortController();
    fetch(`/api/demo-availability?id=${encodeURIComponent(project.id)}`, { signal: check.signal })
      .then(response => response.ok ? response.json() : null)
      .then(result => {
        if (!check.signal.aborted && ['blocked', 'offline'].includes(result?.status)) onFallback(result.status);
      }).catch(() => {});
    window.addEventListener('offline', offline);
    document.addEventListener('securitypolicyviolation', policy);
    return () => {
      check.abort();
      window.removeEventListener('offline', offline);
      document.removeEventListener('securitypolicyviolation', policy);
    };
  }, [interactive, onFallback, project]);
  useEffect(() => {
    if (!interactive || !loading) return;
    const timeout = setTimeout(() => onFallback('timeout'), 20000);
    return () => clearTimeout(timeout);
  }, [interactive, loading, onFallback]);
  return <div className="rick-tv-screen">
    {interactive ? <>
      <p role="status">{t(loading ? 'demos.loading' : 'demos.liveHelp')}</p>
      <button type="button" className="sr-only focus:not-sr-only rick-extra-control"
        onClick={() => externalLink.current?.focus()}>{t('demos.skipFrame')}</button>
      <iframe src={frameUrl(project)} title={t('demos.frameTitle', { title })}
        sandbox={demoSandbox} referrerPolicy="strict-origin-when-cross-origin" allow="autoplay 'none'"
        credentialless={project.id === 'portfolio' ? '' : undefined}
        onLoad={() => setLoading(false)} onError={() => onFallback('offline')} />
    </> : imageFailed ? <p role="status">{t('demos.noCapture')}</p> :
      <img src={captureFor(project)} alt={t(project.demoChannel.altKey ?? project.image.altKey ?? 'projetos.previewAlt', { title })}
        width="1440" height="900" decoding="async" onError={() => setImageFailed(true)} />}
  </div>;
}

export default function DemoCenter({ theme, dimension, onSectionLink }) {
  const { t, i18n } = useTranslation();
  const summary = useRef(null);
  const externalLink = useRef(null);
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [mode, setMode] = useState('capture');
  const project = demoChannels[index];
  const presentation = demoPresentation(theme, dimension);
  const Icon = icons[presentation];
  const titleFor = entry => entry.demoChannel.titleKey ? t(entry.demoChannel.titleKey) : entry.titulo[i18n.language.startsWith('en') ? 'en' : 'pt'];
  const channelName = entry => t('demos.channel', { number: String(entry.demoChannel.number).padStart(2, '0'), title: titleFor(entry) });
  const title = titleFor(project);
  const live = mode === 'live' && project.demoChannel.embeddable;
  function select(next) {
    setIndex(next);
    setMode(live ? 'live' : 'capture');
  }
  function close() {
    summary.current.parentElement.open = false;
    summary.current.focus();
  }
  return <details className="rick-fold rick-tv demo-center" data-presentation={presentation} id="demos"
    onToggle={event => {
      if (event.target !== event.currentTarget) return;
      setOpen(event.currentTarget.open);
      if (!event.currentTarget.open) setMode('capture');
    }}
    onKeyDown={event => { if (open && event.key === 'Escape' && !event.defaultPrevented) { event.preventDefault(); close(); } }}>
    <summary ref={summary}><Icon size={18} aria-hidden="true" /><span>{t(`demos.titles.${presentation}`)}</span>
      <ChevronDown size={16} className="rick-fold-arrow" aria-hidden="true" /></summary>
    {open && <div className="rick-fold-body">
      <div className="rick-tv-controls">
        <button type="button" className="rick-extra-control" aria-label={t('demos.previous')} onClick={() => select((index + demoChannels.length - 1) % demoChannels.length)}><ChevronLeft aria-hidden="true" size={18} /></button>
        <OptionMenu label={t('demos.select')} triggerLabel={channelName(project)} triggerClassName="rick-tv-channel"
          triggerContent={<><span>{channelName(project)}</span><ChevronDown aria-hidden="true" size={16} /></>}
          groups={[{ options: demoChannels.map(entry => ({ id: entry.id, label: channelName(entry) })) }]} value={project.id}
          onChange={id => select(demoChannels.findIndex(entry => entry.id === id))} width={360} />
        <button type="button" className="rick-extra-control" aria-label={t('demos.next')} onClick={() => select((index + 1) % demoChannels.length)}><ChevronRight aria-hidden="true" size={18} /></button>
      </div>
      <div className="demo-modes" role="group" aria-label={t('demos.mode')}>
        <button type="button" className="rick-extra-control" aria-pressed={!live} onClick={() => setMode('capture')}>{t('demos.capture')}</button>
        <button type="button" className="rick-extra-control" disabled={!project.demoChannel.embeddable}
          aria-pressed={live} onClick={() => setMode('live')}>{t('demos.live')}</button>
      </div>
      <p className="sr-only" role="status">{channelName(project)}</p>
      {(!project.demoChannel.embeddable || !['live', 'capture'].includes(mode)) &&
        <p role="status">{t(`demos.${project.demoChannel.embeddable ? mode : 'blocked'}`)}</p>}
      <DemoScreen key={`${project.id}-${live}`} project={project} title={title} interactive={live} onFallback={setMode} externalLink={externalLink} />
      <div className="rick-extra-links">
        <a ref={externalLink} href={project.demoUrl} target="_blank" rel="noopener noreferrer">{t('demos.external')} <ArrowUpRight aria-hidden="true" size={15} /></a>
        <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">{t('demos.repository')} ↗</a>
        <a href={`/?project=${project.id}#projetos`} onClick={onSectionLink}>{t('rick.extras.tv.project')}</a>
        <button type="button" className="rick-extra-control demo-close" onClick={close}><X size={15} aria-hidden="true" />{t('demos.close')}</button>
      </div>
    </div>}
  </details>;
}
