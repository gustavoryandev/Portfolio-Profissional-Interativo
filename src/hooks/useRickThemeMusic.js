import { useCallback, useEffect, useRef, useState } from 'react';
import { BEYOND_CURVE_TRACK, RICK_THEME_TRACK, createRickThemeMusic, readRickMusicVolume } from '../services/rickThemeMusic.js';
import { createFlightSound } from '../services/rickFlightSound.js';
import { isEmbeddedPortfolio } from '../data/demoPresentation.js';
import { BEYOND_CURVE } from '../data/rickDimensions.js';

const pauseKey = 'rick-morty-music-paused';

export default function useRickThemeMusic() {
  const player = useRef(null);
  const outgoing = useRef(null);
  const effects = useRef(null);
  const track = useRef(RICK_THEME_TRACK.preview);
  const pausedByVisitor = useRef(false);
  const savedVolume = useRef(null);
  if (savedVolume.current === null) {
    savedVolume.current = readRickMusicVolume({ getItem: key => window.localStorage.getItem(key) });
    try { pausedByVisitor.current = window.localStorage.getItem(pauseKey) === '1'; } catch {}
  }
  const [musicVolume, setMusicVolume] = useState(savedVolume.current);
  const [musicStatus, setMusicStatus] = useState('idle');
  const getPlayer = useCallback(() => {
    if (outgoing.current?.source === track.current) {
      outgoing.current.dispose();
      outgoing.current = null;
    }
    return player.current ??= createRickThemeMusic(window.Audio, (status, blocked) => {
      setMusicStatus(blocked ? 'blocked' : status);
    }, { volume: savedVolume.current, hidden: document.hidden, clock: window, source: track.current });
  }, []);
  const getMusicTime = useCallback(() => track.current === BEYOND_CURVE_TRACK.preview
    ? player.current?.timeMs() ?? null : null, []);
  const playRickSfx = useCallback(name => {
    if (name === 'stop' || document.hidden || pausedByVisitor.current || isEmbeddedPortfolio()) {
      effects.current?.dispose();
      effects.current = null;
      return;
    }
    if (!savedVolume.current) return;
    try {
      if (name === 'charge' && (!effects.current || effects.current.closed)) {
        effects.current = createFlightSound(window, savedVolume.current);
      }
      effects.current?.cue(name);
    } catch {
      // A missing or restricted audio graph must never interrupt the route.
      effects.current?.dispose();
      effects.current = null;
    }
  }, []);
  const changeMusicVolume = useCallback(value => {
    savedVolume.current = value;
    setMusicVolume(value);
    player.current?.setVolume(value);
    effects.current?.setVolume(value);
    try { window.localStorage.setItem('rick-morty-volume', String(value)); } catch {}
  }, []);
  const selectMusic = useCallback((dimension, autoplay = false, mix = 1, restart = false) => {
    const source = isEmbeddedPortfolio() ? null
      : (dimension === BEYOND_CURVE ? BEYOND_CURVE_TRACK : RICK_THEME_TRACK).preview;
    if (source !== track.current) {
      outgoing.current?.dispose();
      outgoing.current = player.current;
      outgoing.current?.dispose(true);
      player.current = null;
      track.current = source;
      setMusicStatus(source ? 'idle' : 'unavailable');
    }
    player.current?.setCinematicGain(mix);
    if (autoplay && source && !pausedByVisitor.current && savedVolume.current > 0) {
      const current = getPlayer();
      current.setCinematicGain(mix);
      void current.play({ restart });
    }
  }, [getPlayer]);
  const setMusicCue = useCallback(scale => player.current?.setCinematicGain(scale), []);
  const stopMusic = useCallback(() => {
    player.current?.dispose();
    outgoing.current?.dispose();
    outgoing.current = null;
    player.current = null;
    playRickSfx('stop');
    setMusicStatus('idle');
  }, [playRickSfx]);
  const toggleMusic = useCallback(() => {
    if (!track.current) return;
    const current = getPlayer();
    pausedByVisitor.current = current.isActive();
    try { window.localStorage.setItem(pauseKey, pausedByVisitor.current ? '1' : '0'); } catch {}
    if (pausedByVisitor.current) {
      current.pause();
      playRickSfx('stop');
    } else void current.play();
  }, [getPlayer, playRickSfx]);
  useEffect(() => {
    const visibility = () => {
      player.current?.setVisibility(document.hidden);
      if (document.hidden) {
        outgoing.current?.dispose();
        playRickSfx('stop');
      }
    };
    document.addEventListener('visibilitychange', visibility);
    return () => {
      document.removeEventListener('visibilitychange', visibility);
      player.current?.dispose();
      outgoing.current?.dispose();
      outgoing.current = null;
      player.current = null;
      playRickSfx('stop');
    };
  }, [playRickSfx]);
  return { musicStatus, musicVolume, changeMusicVolume, selectMusic, setMusicCue, stopMusic, toggleMusic, getMusicTime, playRickSfx };
}
