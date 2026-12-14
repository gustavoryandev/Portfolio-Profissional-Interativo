import { useContext, useEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ThemeContext } from '../../context/ThemeState';
import PickleFrames, { frameCounts } from './PickleFrames';
import useCharacterActivity from './useCharacterActivity';
import { useReducedSceneMotion, useSceneAssets } from './sceneAssets';

function Experiment({ enabled, visible }) {
  const { t } = useTranslation();
  const { recordDiscovery, effectsPaused } = useContext(ThemeContext) ?? {};
  const ref = useRef(null);
  const active = useCharacterActivity(ref, visible);
  const [found, setFound] = useState(false);
  const [take, setTake] = useState(null);
  const [drawing, setDrawing] = useState({ action: 'still', frame: 0 });
  const [left, setLeft] = useState(false);
  const position = useMotionValue(1);
  const x = useTransform(position, value => `${value * 100}%`);
  const reduced = useReducedSceneMotion() || effectsPaused;
  // The loose gear only moves while the runner's feet pass the centre mark.
  const gearY = useTransform(position, [.25, .37, .48, .5, .52, .63, .75], [0, -6, -20, -21, -20, -6, 0]);
  const gearAngle = useTransform(position, [.25, .75], [-180, 180]);
  const assets = useSceneAssets(visible ? 'experiment' : null, active || Boolean(take));

  useEffect(() => {
    if (!take) return;
    const target = take.left ? 0 : 1;
    function settle() {
      position.set(target);
      setFound(true);
      recordDiscovery?.('pickle');
      setDrawing({ action: 'still', frame: 0 });
      setTake(null);
    }
    if (reduced || !active) { settle(); return; }
    if (assets === 'loading') return;
    const assemblyTime = take.assemble ? 690 : 0;
    const runningTime = 1320;
    const anticipation = 310;
    const runStart = anticipation + assemblyTime;
    // One clock drives both foot contact and travel along the track.
    const stop = runStart + runningTime;
    const brakingTime = 350;
    const playback = animate(0, stop + brakingTime, {
      duration: (stop + brakingTime) / 1000, ease: 'linear',
      onUpdate(time) {
        let action, progress;
        if (time < anticipation) { action = 'prepare'; progress = time / anticipation; }
        else if (time < runStart) { action = 'assemble'; progress = (time - anticipation) / assemblyTime; }
        else if (time < stop) {
          action = 'run';
          const t = (time - runStart) / runningTime;
          progress = t * t * (3 - 2 * t);
          position.set(take.left ? 1 - progress : progress);
        } else {
          action = 'brake';
          progress = (time - stop) / brakingTime;
          position.set(target);
        }
        const frame = Math.floor(Math.min(.9999, progress) * frameCounts[action] * (action === 'run' ? 2 : 1)) % frameCounts[action];
        setDrawing(previous => previous.action === action && previous.frame === frame ? previous : { action, frame });
      },
      onComplete: settle,
    });
    return () => playback.stop();
  }, [take, assets, reduced, active, position, recordDiscovery]);

  if (!enabled) return null;
  return <div ref={ref} className="lab-pickle-stage" data-rick-motion data-spotted={active} data-found={found} hidden={!visible}>
    <motion.span className="lost-screw" aria-hidden="true" style={{ y: gearY, rotate: gearAngle }}>⚙</motion.span>
    <motion.div className="pickle-runner" style={{ x }}>
      <button type="button" className="pickle-button" aria-label={t('rick.pickleRun')} aria-disabled={Boolean(take)} aria-pressed={found}
        onClick={() => {
          if (take) return;
          setTake({ left: !left, assemble: !found });
          setLeft(!left);
        }}>
        <PickleFrames {...drawing} suited={found} useImage={assets === 'ready'} facingLeft={found || take ? left : true} />
      </button>
    </motion.div>
    <span className="pickle-experiment" aria-hidden="true">{t(found ? 'rick.ratSuit' : 'rick.experiment')}</span>
    <span className="sr-only" role="status">{found ? t('rick.pickleFound') : ''}</span>
  </div>;
}

export default function LabPickle() {
  const { theme, dimension } = useContext(ThemeContext) ?? {};
  return <Experiment enabled={theme === 'rick-morty'} visible={theme === 'rick-morty' && dimension === 'lab'} />;
}
