import { useContext, useLayoutEffect, useRef, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { REDUCED_MOTION_QUERY, RICK_ARRIVAL_DURATION } from '../../motionPreferences';
import { BEYOND_CURVE } from '../../data/rickDimensions';
import SceneBackdrop from './SceneBackdrop';
import { preloadScene } from './sceneAssets';
import { flightQuality, flightRoute, monitorFlightFrames, portalClock } from './flightTimeline.js';
import { createFlightClock } from '../../services/rickThemeMusic.js';
import { ThemeContext } from '../../context/ThemeState';
import { RickTransitMusic } from '../RickThemeMusic';

export default function BeyondCurveTransit({ trip, onArrive, onFinish, onMusicCue }) {
  const { t } = useTranslation();
  const returnFocus = useRef(null);
  const dialog = useRef(null);
  const canvas = useRef(null);
  const skip = useRef(null);
  const finish = useRef(null);
  const incoming = trip.destination === BEYOND_CURVE;
  const dock = trip.destination === 'corrupted';
  const backdrop = incoming ? 'mansion' : dock ? 'dock' : 'garage';
  const origin = trip.origin === BEYOND_CURVE ? 'mansion' : trip.origin === 'corrupted' ? 'plaza' : 'garage';
  const portal = incoming || trip.origin === BEYOND_CURVE ? undefined : trip.origin;
  const extended = incoming && trip.extended;
  const { getMusicTime, playRickSfx } = useContext(ThemeContext);
  const route = useMemo(() => flightRoute(trip), [trip]);
  const [shot, setShot] = useState(route.cues[0].shot);

  useLayoutEffect(() => {
    const node = dialog.current;
    const stage = canvas.current;
    const preference = window.matchMedia?.(REDUCED_MOTION_QUERY);
    let frame;
    let timer;
    let active = true;
    let arrived = false;
    let presentationStart;
    const arrive = () => {
      if (arrived) return;
      arrived = true;
      // The separately replayable dock flyby would switch to third person.
      onArrive(trip.destination);
    };
    const settle = interrupted => {
      if (!active) return;
      active = false;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      arrive();
      if (interrupted) playRickSfx('stop');
      onFinish(interrupted);
    };
    const interrupt = () => settle(true);
    finish.current = interrupt;
    const onPreference = () => { if (preference.matches) interrupt(); };
    const onVisibility = () => { if (document.hidden) interrupt(); };
    if (document.hidden || preference?.matches) {
      interrupt();
      return;
    }

    returnFocus.current = trip.opener ?? document.activeElement;
    if (node.showModal) node.showModal();
    else node.setAttribute('open', '');
    skip.current.focus({ preventScroll: true });
    if (!incoming) void preloadScene(dock ? 'citadelExterior' : 'labExterior');

    function present(now, arrivalShot) {
      if (presentationStart !== undefined) return;
      presentationStart = now;
      setShot(arrivalShot);
    }

    function finishFlight(now) {
      // Mount the new theme under the completed landscape, after the rim
      // has left the frame. The compositor carries the last forward drift.
      const presentation = extended ? RICK_ARRIVAL_DURATION.beyond : route.presentationMs ?? 0;
      const duration = Math.max(480, presentationStart + presentation - now);
      node.style.setProperty('--settle-duration', `${duration}ms`);
      node.dataset.landed = 'true';
      arrive();
      timer = window.setTimeout(() => settle(false), duration);
    }

    const context = stage.getContext('2d');
    const start = window.performance.now();
    const monitor = monitorFlightFrames();
    const device = {
      hardwareConcurrency: navigator.hardwareConcurrency, connection: navigator.connection,
      devicePixelRatio: window.devicePixelRatio,
    };
    let level = 0;
    let dirty = true;
    let quality, width, height;
    let cueIndex = 0;
    const resize = () => {
      if (node.dataset.landed) settle(false);
      else dirty = true;
    };
    function fallbackScene() {
      if (!active || presentationStart !== undefined) return;
      window.clearTimeout(timer);
      playRickSfx('stop');
      settle(false);
    }
    function begin({ createFlightRenderer }) {
      if (!active || presentationStart !== undefined) return;
      window.clearTimeout(timer);
      const draw = createFlightRenderer(trip, {
        origin: node.querySelector('.beyond-transit-origin img'),
        destination: node.querySelector('.beyond-transit-destination img'),
      });
      // A cold import must not consume the opening of a short trip.
      let prev = performance.now();
      const elapsed = extended ? createFlightClock(start, getMusicTime) : portalClock(prev);
      function advance(now) {
        if (!active) return;
        const time = Math.min(route.duration, elapsed(now));
        const nextLevel = monitor(now - prev);
        prev = now;
        if (nextLevel) { level = nextLevel; dirty = true; }
        if (dirty) {
          width = Math.max(1, stage.clientWidth);
          height = Math.max(1, stage.clientHeight);
          quality = flightQuality(width, height, device, level);
          node.dataset.quality = quality.detail;
          stage.width = Math.round(width * quality.density);
          stage.height = Math.round(height * quality.density);
          context.setTransform(stage.width / width, 0, 0, stage.height / height, 0, 0);
          dirty = false;
        }
        while (route.cues[cueIndex + 1]?.at <= time) {
          const cue = route.cues[++cueIndex];
          if (cue.gain) onMusicCue?.(cue.gain);
          if (cue.sound && time - cue.at < 260) playRickSfx(cue.sound);
          if (cue.arrival) present(now, cue.shot ?? backdrop);
          else setShot(cue.shot);
        }
        node.style.setProperty('--flight-progress', time / route.duration);
        try {
          draw(context, width, height, time, route.duration, quality.detail === 'low');
        } catch {
          // Loss of an accelerated surface must not trap the visitor in the dialog.
          interrupt();
          return;
        }
        if (time === route.duration) finishFlight(now);
        else frame = requestAnimationFrame(advance);
      }
      frame = requestAnimationFrame(advance);
    }
    if (context) {
      timer = window.setTimeout(fallbackScene, 1500);
      void import('./curveFlight.js').then(begin).catch(fallbackScene);
      window.addEventListener('resize', resize);
    } else fallbackScene();
    preference?.addEventListener('change', onPreference);
    stage.addEventListener('contextlost', interrupt);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('popstate', interrupt);
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      preference?.removeEventListener('change', onPreference);
      stage.removeEventListener('contextlost', interrupt);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', resize);
      window.removeEventListener('popstate', interrupt);
      const restore = node.contains(document.activeElement);
      if (node.close) node.close();
      else node.removeAttribute('open');
      const opener = returnFocus.current;
      if (restore && opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [backdrop, dock, extended, incoming, onArrive, onFinish, onMusicCue, getMusicTime, playRickSfx, route, trip]);

  return <dialog ref={dialog} className="beyond-transit" data-shot={shot} data-destination={trip.destination}
    data-portal={portal ?? BEYOND_CURVE} data-renderer="canvas"
    aria-label={t('rick.beyond.scenes.transit')}
    onCancel={event => { event.preventDefault(); finish.current?.(); }}
    onKeyDown={event => {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); finish.current?.(); }
    }}>
    <div className="beyond-transit-field" aria-hidden="true">
      <SceneBackdrop scene={backdrop} className="beyond-transit-destination" />
      <SceneBackdrop scene={origin} className="beyond-transit-origin" />
      <canvas ref={canvas} className="beyond-transit-canvas" />
    </div>
    <div className="transit-meter" aria-hidden="true"><i /></div>
    <div key={shot} className="beyond-transit-caption">
      {shot === 'mansion' ? <><p>{t('rick.beyond.scenes.mansion')}</p><h2>{t('rick.beyond.name')}</h2></>
        : shot === 'citadel' ? <><p>{t('rick.welcomeGustavo')}</p><h2>{t('rick.citadelName')}</h2></>
        : shot === 'garage' ? <h2>{t('rick.garageName')}</h2>
          : <p>{t(`rick.beyond.scenes.${shot}`)}</p>}
    </div>
    <RickTransitMusic destination={trip.destination} />
    <button ref={skip} type="button" className="beyond-transit-skip" onClick={() => finish.current?.()}>
      {t('rick.beyond.skip')}
    </button>
  </dialog>;
}
