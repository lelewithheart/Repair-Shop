// Choosing how hard the week is, including the custom settings.
import { S } from '../data/strings.en.js';
import { G, newWeek, saveProfile } from '../game.js';
import { DIFFICULTY_IDS, CUSTOM_RANGES, CUSTOM_CHOICES } from '../sim/difficulty.js';
import { C, H, W, rect, text, centered, panel, button } from '../ui.js';

const COLORS = { easy: C.good, normal: C.text, hard: C.bad, custom: C.gold };
const ROWS = ['customers', 'patience', 'dueBonus', 'rent', 'startMoney', 'doubles', 'hardFaults', 'surprises', 'codex', 'colors', 'tip', 'suspects'];

function valueText(key, value) {
    if (key === 'rent' || key === 'startMoney') return `€${value}`;
    if (key === 'dueBonus') return `${value >= 0 ? '+' : ''}${value} min`;
    if (key in CUSTOM_RANGES) return String(value);
    return S.difficulty.values[String(value)];
}

function step(key, direction) {
    const custom = G.custom;
    if (CUSTOM_RANGES[key]) {
        const { min, max, step: size } = CUSTOM_RANGES[key];
        custom[key] = Math.max(min, Math.min(max, custom[key] + direction * size));
        return;
    }
    const choices = CUSTOM_CHOICES[key];
    const index = choices.indexOf(custom[key]);
    custom[key] = choices[(index + direction + choices.length) % choices.length];
}

function drawCustom() {
    const x = 70;
    const y = 18;
    const width = 340;
    panel(x, y, width, 236);
    text(S.difficulty.customTitle, x + 8, y + 6, C.gold);
    ROWS.forEach((key, i) => {
        const rowY = y + 22 + i * 16;
        text(S.difficulty.rows[key], x + 8, rowY + 3, C.text);
        if (button(x + 200, rowY, 16, 14, '<', { align: 'center' })) step(key, -1);
        centered(valueText(key, G.custom[key]), x + 260, rowY + 3, C.gold);
        if (button(x + 304, rowY, 16, 14, '>', { align: 'center' })) step(key, 1);
    });
    if (button(x + 8, y + 216, 70, 14, S.difficulty.back, { align: 'center' })) G.panel = null;
    if (button(x + width - 108, y + 216, 100, 14, S.difficulty.start, { align: 'center', color: C.good, sound: 'door' })) {
        saveProfile();
        G.panel = null;
        newWeek('custom');
    }
}

export function drawDifficulty() {
    rect(0, 0, W, H, C.ink);
    if (G.panel === 'custom') {
        drawCustom();
        return;
    }
    centered(S.difficulty.title, W / 2, 30, C.gold);
    DIFFICULTY_IDS.forEach((id, i) => {
        const x = 8 + i * 118;
        const y = 56;
        panel(x, y, 112, 150);
        centered(S.difficulty.names[id], x + 56, y + 8, COLORS[id]);
        S.difficulty.lines[id].forEach((line, row) => centered(line, x + 56, y + 30 + row * 14, C.dim));
        if (button(x + 8, y + 126, 96, 16, id === 'custom' ? 'SET UP' : S.difficulty.start, { align: 'center', color: COLORS[id], sound: id === 'custom' ? 'click' : 'door' })) {
            if (id === 'custom') G.panel = 'custom';
            else newWeek(id);
        }
    });
    if (button(W / 2 - 40, 230, 80, 16, S.difficulty.back, { align: 'center' })) G.scene = 'title';
}
