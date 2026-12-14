export const MOBILE_LAYOUT_QUERY = '(width < 768px)';
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
export const STATIC_MOTION_QUERY = `${MOBILE_LAYOUT_QUERY}, ${REDUCED_MOTION_QUERY}`;

// Milliseconds. The film and the short return to Beyond keep their own timing.
export const RICK_INTRO_DURATION = { garage: 5800, citadel: 4600, repeatDock: 2700, astra: 4200 };
export const RICK_ARRIVAL_DURATION = { garage: 3900, repeatGarage: 2500, beyond: 2850, repeatBeyond: 990 };
