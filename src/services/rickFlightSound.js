// Short, gesture-initiated effects. The soundtrack stays on the media element
// so seeking or an unavailable Web Audio implementation cannot stall a trip.
export function createFlightSound(clock, volume) {
  const AudioContext = clock.AudioContext ?? clock.webkitAudioContext;
  if (!AudioContext) return null;

  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = volume / 100;
  master.connect(context.destination);
  let idle;
  let closed = false;

  function dispose() {
    if (closed) return;
    closed = true;
    clock.clearTimeout(idle);
    void context.close().catch(() => {});
  }

  // Each voice is a one-shot with its own attack, pitch sweep and decay.
  // Resonant noise and pitch sweeps are generated only for the crossing.
  function voice(type, from, to, gain, attack, duration, delay = 0) {
    const start = context.currentTime + delay;
    const end = start + duration;
    const amplitude = context.createGain();
    amplitude.gain.setValueAtTime(0, start);
    amplitude.gain.linearRampToValueAtTime(gain, start + attack);
    amplitude.gain.exponentialRampToValueAtTime(.0001, end);
    amplitude.connect(master);
    const wind = type === 'wind';
    const source = wind ? context.createBufferSource() : context.createOscillator();
    let filter;
    if (wind) {
      filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = .85;
      const size = Math.ceil(duration * context.sampleRate);
      source.buffer = context.createBuffer(1, size, context.sampleRate);
      const data = source.buffer.getChannelData(0);
      for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1;
      source.connect(filter);
      filter.connect(amplitude);
    } else {
      source.type = type;
      source.connect(amplitude);
    }
    const frequency = (filter ?? source).frequency;
    frequency.setValueAtTime(from, start);
    frequency.exponentialRampToValueAtTime(to, end);
    source.start(start);
    source.stop(end);
  }

  function cue(name) {
    if (closed) return;
    clock.clearTimeout(idle);
    idle = clock.setTimeout(dispose, name === 'arrival' ? 1400 : 12500);
    switch (name) {
      case 'charge':
        void context.resume().catch(dispose);
        voice('sine', 74, 220, .032, .28, .88);
        voice('triangle', 392, 784, .014, .012, .19, .08);
        break;
      case 'thrust':
        voice('wind', 260, 2500, .12, .71, 1.38);
        voice('sine', 78, 152, .036, .54, 1.12);
        voice('sine', 680, 126, .026, .055, .48, .87);
        break;
      case 'rupture':
        voice('sine', 168, 38, .085, .015, .79);
        voice('wind', 3800, 170, .16, .008, .71);
        voice('triangle', 1580, 304, .016, .009, .29, .04);
        voice('wind', 1700, 4200, .033, .025, .32, .19);
        break;
      case 'portal':
        voice('wind', 4200, 950, .079, .012, .24);
        voice('sine', 840, 159, .044, .024, .39);
        voice('wind', 640, 3100, .062, .12, .57, .07);
        voice('sine', 208, 627, .023, .16, .57, .1);
        break;
      case 'cross':
        voice('wind', 2300, 120, .14, .1, .78);
        voice('sine', 392, 98, .044, .08, .55);
        voice('triangle', 124, 481, .015, .09, .24, .17);
        break;
      case 'arrival':
        voice('sine', 585, 587, .018, .085, 1.15);
        voice('sine', 700, 698, .012, .09, 1, .08);
        break;
    }
  }

  return {
    cue, dispose,
    get closed() { return closed; },
    setVolume(value) {
      if (!closed) master.gain.setTargetAtTime(value / 100, context.currentTime, .012);
    },
  };
}
