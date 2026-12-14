import { BEYOND_CURVE } from '../../data/rickDimensions';

// Angular marks share the portrait's centre, so the same dial works at both
// the small console size and the full-size Astra entrance.
export default function RelayDial({ dimension }) {
  return <svg className="rick-relay" viewBox="-60 -60 120 120" fill="none"
    stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false">
    {dimension === BEYOND_CURVE ? <>
      <circle r="50" strokeDasharray="40 9 1 9 10 9.54" />
      <path className="relay-head" d="M-57 0a57 57 0 0 1 43 -55M57 0a57 57 0 0 1 -43 55M0 -59l3 5 -3 5 -3 -5Z" />
    </> : dimension === 'corrupted' ? <>
      <path d="M-55 -24v-31h31m48 0h31v31m0 48v31h-31m-48 0h-31v-31" />
      <circle className="relay-head" r="51" strokeWidth="5" strokeDasharray="1.6 5.08" />
    </> : <>
      <path d="M-52 -14Q-48 -48 -9 -53M17 -51Q48 -41 54 -3M52 16Q43 49 3 54M-12 52Q-48 42 -52 9" />
      <circle className="relay-head" r="51" strokeWidth="5" strokeDasharray="13 11 2 11 25 18.11" />
    </>}
  </svg>;
}
