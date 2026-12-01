// All sound is synthesized with the Web Audio API: short oscillator blips, no audio
// files, nothing fetched. Sound starts only after the first user gesture, so the
// page never tries to play before the browser allows it.
export function createAudio() {
  let context = null;

  function ensure() {
    if (context === null) {
      try {
        const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
        context = AudioContextClass ? new AudioContextClass() : null;
      } catch {
        context = null;
      }
    }
    if (context !== null && context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }

  function tone(startFreq, endFreq, seconds, type, volume) {
    const audio = ensure();
    if (audio === null) return;
    const now = audio.currentTime;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(startFreq, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(endFreq, 1), now + seconds);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(now);
    oscillator.stop(now + seconds);
  }

  return {
    unlock() {
      ensure();
    },
    // Catch: a bright blip that climbs a little higher with the combo multiplier.
    catch(multiplier) {
      tone(520 + multiplier * 90, 940 + multiplier * 90, 0.12, 'sine', 0.16);
    },
    golden() {
      tone(660, 1320, 0.22, 'triangle', 0.18);
      tone(990, 1980, 0.18, 'sine', 0.1);
    },
    // Meteor hit: a low thud.
    hit() {
      tone(180, 55, 0.28, 'sawtooth', 0.2);
    },
    // New wave: a rising two-note arpeggio.
    wave() {
      tone(440, 440, 0.09, 'square', 0.07);
      window.setTimeout(() => tone(660, 660, 0.12, 'square', 0.07), 90);
    },
    over() {
      tone(392, 392, 0.16, 'triangle', 0.14);
      window.setTimeout(() => tone(311, 311, 0.16, 'triangle', 0.14), 160);
      window.setTimeout(() => tone(233, 180, 0.34, 'triangle', 0.14), 320);
    },
  };
}
