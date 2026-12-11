import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { useTranslation } from 'react-i18next';
import '../../i18n/index.js';
import DimensionalPortal, { type PortalQuality } from '../../components/rick/portal/DimensionalPortal';
import './demo.css';
import '../../components/rick/portal/profile-photo.css';

function PortalDemo() {
  const { t, i18n } = useTranslation();
  const [open, setOpen] = useState(true);
  const [paused, setPaused] = useState(false);
  const [quality, setQuality] = useState<PortalQuality>('auto');
  const [glow, setGlow] = useState(.65);
  const [phase, setPhase] = useState('opening');
  const settings = { isOpen: open, effectsPaused: paused, quality, glowIntensity: glow };
  return <main className="portal-demo">
    <header><a href="/">← {t('portal.portfolio')}</a><h1>{t('portal.title')}</h1></header>
    <div className="portal-examples">
      {(['garage','citadel'] as const).map((variant,i)=><section className="portal-specimen" data-variant={variant} key={variant}>
        <h2>{t(`portal.${variant}`)}</h2>
        <DimensionalPortal {...settings} variant={variant} size="100%" aspectRatio={.92}
          onOpenComplete={i===0 ? ()=>setPhase('open') : undefined}
          onCloseComplete={i===0 ? ()=>setPhase('closed') : undefined}/>
      </section>)}
    </div>
    <fieldset className="portal-controls"><legend>{t('portal.controls')}</legend>
      <button type="button" onClick={()=>{setPhase(open?'closing':'opening');setOpen(!open);}}>{t(open ? 'portal.close' : 'portal.open')}</button>
      <span role="status">{t(`portal.phase.${phase}`)}</span>
      <label><input type="checkbox" checked={paused} onChange={e=>setPaused(e.target.checked)}/> {t('portal.pause')}</label>
      <label>{t('portal.quality.label')} <select value={quality} onChange={e=>setQuality(e.target.value as PortalQuality)}>
        <option value="auto">{t('portal.quality.auto')}</option><option value="low">{t('portal.quality.low')}</option><option value="high">{t('portal.quality.high')}</option>
      </select></label>
      <label>{t('portal.glow')} <input type="range" min="0" max="1" step=".05" value={glow} onChange={e=>setGlow(e.target.valueAsNumber)}/><output>{new Intl.NumberFormat(i18n.language, { style: 'percent' }).format(glow)}</output></label>
    </fieldset>
    <section className="portal-photo-example"><h2>{t('portal.photo')}</h2>
      <DimensionalPortal {...settings} className="profile-portal" variant="citadel" size={248} aspectRatio={5/6}>
        <img src="/perfil-foto.jpeg" alt="Gustavo Ryan" width="572" height="777"/>
      </DimensionalPortal>
    </section>
  </main>;
}
createRoot(document.getElementById('root')!).render(<StrictMode><PortalDemo/></StrictMode>);
