import { useLayoutEffect, useRef } from 'react';
import { shipArt, useSceneAssets } from './sceneAssets';
import './ship-flight.css';

export function DimensionShip({ className, docked, shipRef, visible = true }) {
  return <span ref={shipRef} className={`dimension-ship ${className}`} data-rick-motion data-docked={docked} data-active={visible} aria-hidden="true">
    <span className="ship-hull">
      {!docked && <>
        <i className="ship-exhaust"><b /></i>
        <i className="ship-brake" />
        <i className="ship-brake ship-brake-near" />
      </>}
      <img src={shipArt} alt="" draggable="false" width="846" height="569" />
      <i className="ship-glass" />
      <i className="ship-lamp" />
      {!docked && <i className="ship-headlight" />}
    </span>
    {!docked && <i className="ship-smoke" />}
  </span>;
}

export function PortfolioShip({ docked, onDepart, visible }) {
  const status = useSceneAssets('ship', visible);
  const ship = useRef(null);
  useLayoutEffect(() => {
    if (docked || status === 'loading') return;
    if (status === 'fallback' || !visible) { onDepart(); return; }
    let current = true;
    const flight = ship.current?.getAnimations?.().find(effect => effect.animationName === 'garage-flyby');
    const finish = () => { if (current) onDepart(); };
    if (flight) flight.finished.then(finish, finish);
    else finish();
    return () => { current = false; };
  }, [docked, onDepart, status, visible]);
  return status === 'ready' ? <DimensionShip className="rick-ship" docked={docked} shipRef={ship} visible={visible} /> : null;
}
