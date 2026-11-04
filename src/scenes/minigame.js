// Skilled repairs are played, not clicked: dosing thermal paste and soldering capacitors.
import { S } from '../data/strings.en.js';
import { G } from '../game.js';
import { C, H, W, ui, rect, centered, panel, swallowClick, paragraph } from '../ui.js';
import { play } from '../audio.js';
import { PASTE_SPEED, PASTE_MIN, PASTE_MAX, PASTE_LIMIT, pasteVerdict } from '../sim/rules.js';

const X = 120;
const Y = 60;
const WIDTH = 240;
const HEIGHT = 150;

export function startMini(kind, onDone) {
    G.mini = { kind, onDone, time: 0, value: 0, holding: false, hits: 0, misses: 0, joint: 0, result: null, resultTime: 0, speed: 1.1 };
}

function finish(good) {
    const { onDone } = G.mini;
    G.mini = null;
    onDone(good);
}

function disc(cx, cy, radius, color) {
    const r = Math.round(radius);
    for (let y = -r; y <= r; y++) {
        const half = Math.round(Math.sqrt(r * r - y * y));
        rect(cx - half, cy + y, half * 2 + 1, 1, color);
    }
}

function drawPaste(mini, dt) {
    const data = S.minigame.paste;
    const pressed = ui.pointerDown;
    // The click that opened this is often still held, so wait for a fresh press.
    if (!pressed) mini.armed = true;
    if (mini.result === null && mini.armed) {
        if (pressed) {
            mini.value += dt * PASTE_SPEED;
            mini.holding = true;
        }
        if ((!pressed && mini.holding) || mini.value >= PASTE_LIMIT) {
            mini.result = pasteVerdict(mini.value);
            play(mini.result === 'ok' ? 'fix' : 'bad');
        }
    }
    const cx = X + WIDTH / 2;
    const cy = Y + 76;
    rect(cx - 36, cy - 36, 72, 72, '#6c7580');
    disc(cx, cy, PASTE_MAX, C.good);
    disc(cx, cy, PASTE_MIN, '#6c7580');
    if (mini.value > 0) disc(cx, cy, Math.min(mini.value, 35), '#d5dbe0');
    if (mini.result) centered(data[mini.result], cx, Y + 118, mini.result === 'ok' ? C.good : C.bad);
    return data;
}

function drawSolder(mini, dt) {
    const data = S.minigame.solder;
    const barX = X + 30;
    const barW = WIDTH - 60;
    const zoneW = 34 - mini.joint * 6;
    const zoneX = barX + 60 + mini.joint * 22;
    if (mini.result === null) {
        mini.value += dt * mini.speed;
        const pos = barX + (Math.sin(mini.value * 3.4) * 0.5 + 0.5) * barW;
        if (ui.clicked) {
            ui.clicked = false;
            const hit = pos >= zoneX && pos <= zoneX + zoneW;
            mini.joint += 1;
            if (hit) mini.hits += 1;
            else mini.misses += 1;
            mini.speed += 0.25;
            play(hit ? 'click' : 'bad');
            if (mini.misses >= 2 || mini.joint >= 3) mini.result = mini.misses < 2;
        }
        mini.pos = pos;
    }
    rect(barX, Y + 62, barW, 12, '#3a3650');
    rect(zoneX, Y + 62, zoneW, 12, C.good);
    rect(Math.round(mini.pos ?? barX), Y + 58, 3, 20, '#ff7a6b');
    for (let i = 0; i < 3; i++) {
        const color = i < mini.hits ? C.good : i < mini.hits + mini.misses ? C.bad : '#3a3650';
        rect(X + WIDTH / 2 - 34 + i * 26, Y + 92, 16, 16, color);
    }
    return data;
}

export function drawMini(dt) {
    const mini = G.mini;
    rect(0, 0, W, H, '#00000088');
    panel(X, Y, WIDTH, HEIGHT);
    const data = mini.kind === 'paste' ? drawPaste(mini, dt) : drawSolder(mini, dt);
    centered(data.title, X + WIDTH / 2, Y + 6, C.gold);
    paragraph(data.help, X + 10, Y + 20, WIDTH - 20, C.dim);
    if (mini.result !== null) {
        mini.resultTime += dt;
        if (mini.resultTime > 1) finish(mini.result === true || mini.result === 'ok');
    }
    swallowClick();
}
