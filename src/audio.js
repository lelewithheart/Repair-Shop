// Tiny synth for interface sounds. Nothing plays until the first click, browsers require that.
let context = null;
let muted = false;

function tone(freq, start, length, type = 'square', volume = 0.04) {
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(volume, context.currentTime + start);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + start + length);
    osc.connect(gain);
    gain.connect(context.destination);
    osc.start(context.currentTime + start);
    osc.stop(context.currentTime + start + length);
}

const SOUNDS = {
    click: () => tone(520, 0, 0.05),
    test: () => { tone(330, 0, 0.08); tone(440, 0.09, 0.08); },
    fix: () => { tone(180, 0, 0.07, 'sawtooth'); tone(240, 0.08, 0.07, 'sawtooth'); },
    door: () => { tone(880, 0, 0.18, 'triangle', 0.07); tone(660, 0.16, 0.26, 'triangle', 0.07); },
    cash: () => { tone(1040, 0, 0.07); tone(1560, 0.08, 0.16); },
    bad: () => { tone(170, 0, 0.18, 'sawtooth'); tone(120, 0.18, 0.28, 'sawtooth'); },
    zap: () => { for (let i = 0; i < 9; i++) tone(90 + (i * 170) % 900, i * 0.035, 0.05, 'sawtooth', 0.09); },
};

export function play(name) {
    if (muted) return;
    try {
        context ??= new (window.AudioContext || window.webkitAudioContext)();
        if (context.state === 'suspended') context.resume();
        SOUNDS[name]?.();
    } catch (error) {
        // Sound is optional, the game runs without it.
    }
}

export function toggleMute() {
    muted = !muted;
    return muted;
}

export const isMuted = () => muted;
