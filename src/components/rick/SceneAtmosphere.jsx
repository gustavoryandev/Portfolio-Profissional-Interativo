import { useContext } from 'react';
import { ThemeContext } from '../../context/ThemeState';
import { useReducedSceneMotion } from './sceneAssets';
import './scene-atmosphere.css';

// Coordinates match the uncropped artwork. Each animated piece occupies only
// the bounds of its prop so that a small effect never repaints the backdrop.
function Bench() {
  return <div className="scenery-artboard">
    <svg className="lab-scope" viewBox="160 710 110 126" fill="none" stroke="#adff96" strokeWidth="2">
      <path className="scope-trace" pathLength="1" d="M175 798 Q185 796 195 768 T214 772 T237 772 T257 759" />
      <path d="M181 814l22-5m32-76l14-2" opacity=".38" />
    </svg>
    <span className="lab-cell" />
    <svg className="lab-coil" viewBox="1040 130 106 151" fill="none" stroke="#defe99" strokeLinejoin="round">
      <path strokeWidth="6" opacity=".25" d="M1070 216 Q1071 158 1104 203 T1133 259" />
      <path strokeWidth="2" d="M1070 216l-8-18 17 2-7-17 22 11 6-9 4 18M1104 203l8 14 6-5 10 15-7 9 12 23" />
      <g stroke="none" fill="#f9ffdf"><circle cx="1070" cy="215" r="5" /><circle cx="1104" cy="203" r="3" /><circle cx="1133" cy="259" r="3" /></g>
    </svg>
    <span className="lab-vial"><i /><i /><i /></span>
    <span className="lab-vapour" />
    <span className="lab-horizon" />
    <span className="lab-surge" />
  </div>;
}

function Shuttle({ lane }) {
  return <svg viewBox="0 0 114 42" className={`citadel-shuttle lane-${lane}`}>
    <path fill="#123040" stroke="#071825" strokeWidth="2" d="M13 21l10-8 13 1Q54-6 75 16l28 7 5 5-20 6-59-1-13-5z" />
    <path fill="#86c6d8" d="M41 14Q55 3 70 15l-4 2-21-1zm-18 2 54 5 20 5-73-5z" />
    <path fill="#375673" d="M29 30l53 1-10 5H40z" />
    <path fill="#ffdc86" d="M33 24h5v3h-5zm10 0h5v3h-5zm10 0h5v3h-5zm10 1h5v3h-5zm10 0h5v3h-5zm27 0 6 2-5 2z" />
    <g className="shuttle-jet">
      <path fill="#8ceeff" opacity=".52" d="M18 19l-120-6 119 15z" />
      <path fill="#e0ffff" d="M18 21l-50-2 50 7z" />
    </g>
  </svg>;
}

function Plaza() {
  return <>
    <div className="scenery-artboard">
      <span className="plaza-fountain"><i /><i /><b /></span>
      <span className="plaza-fountain plaza-fountain-near"><i /><i /><b /></span>
      <span className="plaza-lift" />
    </div>
    <Shuttle lane="express" />
    <Shuttle lane="local" />
    <Shuttle lane="escort" />
  </>;
}

function Horizon() {
  return <>
    <div className="scenery-artboard">
      <span className="mansion-thruster" />
      <span className="mansion-falls" />
    </div>
    <span className="beyond-orrery">
      <svg viewBox="-96 -64 192 128" fill="none" stroke="currentColor">
        <g transform="rotate(-23)">
          <ellipse rx="87" ry="18" strokeDasharray="52 4 6 3 9 2" strokeWidth=".8" />
          <ellipse rx="68" ry="12" />
          <circle className="orrery-satellite" r="4" fill="#ffdf8c" />
          <circle r="34" fill="#141929" stroke="#ffd676" strokeWidth="1.5" />
          <path fill="#f5c250" d="M0-34a34 34 0 0 1 0 68c35-8 35-60 0-68" />
          <path d="M-65 3Q0 19 65 3M-80 7Q0 28 80 7" stroke="#ffdf8c" />
        </g>
        <path d="M-66 28v24m-11-12h22M56-41h18m-9-9v18" />
      </svg>
    </span>
    <span className="beyond-comet" />
  </>;
}

export default function SceneAtmosphere({ scene, opening = false }) {
  const { crossing, introScene, effectsPaused } = useContext(ThemeContext);
  const reduced = useReducedSceneMotion();
  if (reduced || effectsPaused || (!opening && (crossing || introScene))) return null;
  return <div className="scene-atmosphere" data-scenery={scene} data-rick-motion aria-hidden="true">
    {scene === 'garage' ? <Bench /> : scene === 'mansion' ? <Horizon /> : <Plaza />}
  </div>;
}
