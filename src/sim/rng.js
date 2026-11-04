// Small seeded generator, so a day can be replayed from its seed.
export function nextRandom(state) {
    state.seed = (state.seed + 0x6d2b79f5) | 0;
    let t = state.seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export const between = (state, min, max) => min + nextRandom(state) * (max - min);

export const pick = (state, list) => list[Math.floor(nextRandom(state) * list.length)];

export function shuffled(state, list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(nextRandom(state) * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}
