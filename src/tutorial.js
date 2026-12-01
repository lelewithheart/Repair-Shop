// The guided first customer. Each step allows exactly one action and highlights where it is.
// Later lessons appear once, as short notes when they first matter.
import { S } from './data/strings.en.js';
import { G, saveProfile } from './game.js';
import { C, ui, panel, paragraph, rect, text, button, swallowClick } from './ui.js';

const STEPS = [
    { id: 'intake', allow: 'accept', box: [242, 234, 72, 14] },
    { id: 'bench', allow: 'bench', box: [222, 70, 130, 96] },
    { id: 'power', allow: 'power', box: [262, 116, 60, 14] },
    { id: 'read', allow: 'menu:ram', box: [166, 38, 28, 76] },
    { id: 'inspect', allow: 'inspect_ram', menu: 0 },
    { id: 'menu2', allow: 'menu:ram', box: [166, 38, 28, 76] },
    { id: 'reseat', allow: 'fix:reseat', menu: 1 },
    { id: 'power2', allow: 'power', box: [262, 116, 60, 14] },
    { id: 'back', allow: 'back', box: [412, 238, 62, 14] },
    { id: 'counter', allow: 'counter', box: [62, 164, 116, 50] },
    { id: 'handback', allow: 'handback', box: [368, 62, 72, 14] },
    { id: 'bill', allow: 'bill:fair', box: [130, 136, 220, 15] },
];

// Where the note sits on each step, so it never covers what it talks about.
const ON_BENCH = [262, 134, 212, 100];
const PLACES = {
    power: ON_BENCH,
    read: ON_BENCH,
    inspect: ON_BENCH,
    menu2: ON_BENCH,
    reseat: ON_BENCH,
    power2: ON_BENCH,
    back: ON_BENCH,
    counter: [190, 120, 280, 62],
    handback: [40, 170, 400, 56],
    bill: [4, 22, 112, 170],
};

export const T = { step: -1 };

export const tutorialActive = () => T.step >= 0 && T.step < STEPS.length;

export function startTutorial() {
    T.step = 0;
}

export function allowed(action) {
    return !tutorialActive() || STEPS[T.step].allow === action;
}

export function advance(action) {
    if (tutorialActive() && STEPS[T.step].allow === action) {
        T.step += 1;
        if (T.step >= STEPS.length) {
            T.step = -1;
            G.week.tutorialDone = true;
            saveProfile();
        }
    }
}

export const tutorialMenuRow = () => (tutorialActive() ? STEPS[T.step].menu ?? null : null);

export function drawTutorial() {
    if (!tutorialActive()) return;
    const step = STEPS[T.step];
    const message = S.tutorial[step.id];
    if (step.box) {
        const [bx, by, bw, bh] = step.box;
        const color = Math.floor(performance.now() / 350) % 2 === 0 ? C.gold : '#fff2b8';
        rect(bx - 2, by - 2, bw + 4, 2, color);
        rect(bx - 2, by + bh, bw + 4, 2, color);
        rect(bx - 2, by - 2, 2, bh + 4, color);
        rect(bx + bw, by - 2, 2, bh + 4, color);
    }
    const [x, y, width, height] = PLACES[step.id] ?? [6, 18, 290, 50];
    panel(x, y, width, height);
    text(S.tutorial.who, x + 6, y + 4, C.gold);
    paragraph(message, x + 6, y + 15, width - 12);
}

// One-time notes for later lessons.
export function showTip(key) {
    const week = G.week;
    if (week.tipsSeen.includes(key) || tutorialActive() || G.tip) return;
    week.tipsSeen.push(key);
    G.tip = key;
}

export function drawTip() {
    if (!G.tip) return false;
    const x = 100;
    const y = 80;
    panel(x, y, 280, 96);
    text(S.tutorial.who, x + 8, y + 6, C.gold);
    paragraph(S.tips[G.tip], x + 8, y + 18, 264);
    if (button(x + 102, y + 76, 76, 14, S.tips.ok, { align: 'center' })) G.tip = null;
    swallowClick();
    ui.hot = true;
    return true;
}
