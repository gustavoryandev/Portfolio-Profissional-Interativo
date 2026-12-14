import { useContext, useId, useRef } from 'react';
import { CircleAlert, LoaderCircle, RotateCcw, SlidersHorizontal, Volume2, VolumeX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ThemeContext } from '../context/ThemeState';
import { BEYOND_CURVE } from '../data/rickDimensions';
import { BEYOND_CURVE_TRACK, RICK_MUSIC_VOLUME, RICK_THEME_TRACK } from '../services/rickThemeMusic';
import './rick-theme-music.css';

export default function RickThemeMusic({ className = '', destination }) {
  const { theme, dimension, musicStatus, musicVolume, toggleMusic } = useContext(ThemeContext) ?? {};
  const { t } = useTranslation();
  if (theme !== 'rick-morty') return null;
  const active = musicStatus === 'playing' || musicStatus === 'loading';
  const unavailable = musicStatus === 'unavailable';
  const trackControls = (destination ?? dimension) === BEYOND_CURVE ? 'rick.beyond.music' : 'rick.music';
  const retry = musicStatus === 'error' || musicStatus === 'blocked';
  const label = t(unavailable ? 'rick.music.state.unavailable' : active ? `${trackControls}.pause` : retry ? 'rick.music.retry'
    : musicStatus === 'ended' ? 'rick.music.replay' : `${trackControls}.play`);
  const Icon = musicStatus === 'loading' ? LoaderCircle : musicStatus === 'blocked' ? CircleAlert
    : retry || musicStatus === 'ended' ? RotateCcw : active && musicVolume > 0 ? Volume2 : VolumeX;
  const notice = ['loading', 'error', 'ended', 'blocked'].includes(musicStatus) ? t(`rick.music.state.${musicStatus}`) : '';
  return <button type="button" data-rick-motion className={`icon-button rick-theme-music ${className}`} onClick={toggleMusic}
    data-playback={musicStatus} aria-label={label} title={retry ? notice : label} aria-pressed={active} disabled={unavailable}>
    <Icon size={18} aria-hidden="true" />
    <span className="sr-only" role="status">{notice}</span>
  </button>;
}

function MusicVolume({ id }) {
  const { t } = useTranslation();
  const { musicVolume, changeMusicVolume } = useContext(ThemeContext);
  return <input id={id} className="rick-music-volume" type="range" min="0" max="100" step="1" value={musicVolume}
    aria-label={t('rick.music.volume')} aria-valuetext={`${musicVolume}%`}
    onChange={event => changeMusicVolume(event.currentTarget.valueAsNumber)} />;
}

export function RickTransitMusic({ destination }) {
  const { musicStatus } = useContext(ThemeContext) ?? {};
  const { t } = useTranslation();
  if (!musicStatus || musicStatus === 'unavailable') return null;
  return <div className="rick-transit-music" role="group" aria-label={t('rick.music.settings')}>
    <RickThemeMusic destination={destination} />
    <MusicVolume />
  </div>;
}

export function RickThemeControls({ mobile = false }) {
  const { theme, dimension, musicStatus, musicVolume, changeMusicVolume, effectsPaused, changeEffectsPaused } = useContext(ThemeContext) ?? {};
  const { t } = useTranslation();
  const id = useId();
  const trigger = useRef(null);
  const beforeMute = useRef(RICK_MUSIC_VOLUME);
  if (theme !== 'rick-morty') return null;
  const track = dimension === BEYOND_CURVE ? BEYOND_CURVE_TRACK : RICK_THEME_TRACK;
  const muted = musicVolume === 0;
  const muteLabel = t(muted ? 'rick.music.unmute' : 'rick.music.mute');

  function mute() {
    if (!muted) beforeMute.current = musicVolume;
    changeMusicVolume(muted ? beforeMute.current : 0);
  }

  function position(event) {
    if (event.newState !== 'open') return;
    const button = trigger.current.getBoundingClientRect();
    const below = window.innerHeight - button.bottom;
    const above = button.top;
    const up = below < 300 && above > below;
    // Keep the settings reachable when opened from the mobile navigation sheet.
    Object.assign(event.currentTarget.style, {
      top: up ? 'auto' : `${button.bottom + 8}px`,
      bottom: up ? `${window.innerHeight - button.top + 8}px` : 'auto',
      maxHeight: `${Math.max(60, (up ? above : below) - 16)}px`,
    });
    event.currentTarget.style.setProperty('--rick-settings-right', `${window.innerWidth - button.right}px`);
  }
  return <div className={`rick-media-controls${mobile ? ' rick-mobile-media' : ''}`}>
    <RickThemeMusic />
    <button ref={trigger} type="button" className="icon-button rick-media-settings" popoverTarget={id}
      aria-label={t('rick.music.settings')} title={t('rick.music.settings')}>
      <SlidersHorizontal size={17} aria-hidden="true" />
    </button>
    <div id={id} className="rick-settings-popover" popover="auto" role="group" aria-label={t('rick.music.settings')} onBeforeToggle={position}>
      <div className="rick-now-playing" data-playing={musicStatus === 'playing' && !muted}>
        <span className="rick-wave-meter" data-rick-motion aria-hidden="true"><i /><i /><i /><i /><i /></span>
        <div><strong>{track.title}</strong><span>{track.artist}</span></div>
      </div>
      <label className="rick-volume-label" htmlFor={`${id}-volume`}>
        <span>{t('rick.music.volume')}</span><span aria-hidden="true">{musicVolume}%</span>
      </label>
      <div className="rick-volume-controls">
        <MusicVolume id={`${id}-volume`} />
        <button type="button" className="rick-mute" onClick={mute} aria-label={muteLabel} title={muteLabel}>
          {muted ? <VolumeX size={18} aria-hidden="true" /> : <Volume2 size={18} aria-hidden="true" />}
        </button>
      </div>
      <p>{t(`rick.music.state.${musicStatus}`)}</p>
      <label className="rick-effects-option">
        <input type="checkbox" checked={effectsPaused} onChange={event => changeEffectsPaused(event.currentTarget.checked)} />
        <span>{t('rick.music.pauseEffects')}</span>
      </label>
    </div>
  </div>;
}
