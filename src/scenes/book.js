// The handbook: uncle's notes on where to look, limits, viruses and house rules,
// plus the fault pages that fill up as you meet each fault.
import { S } from '../data/strings.en.js';
import { G } from '../game.js';
import { FAULT_IDS } from '../sim/faults.js';
import { C, panel, text, paragraph, button, swallowClick } from '../ui.js';

const CODEX_TAB = S.book.pages.length;

function unlocked(id) {
    const mode = G.week.settings.codex;
    return mode === 'open' || (mode === 'unlock' && G.week.seen.includes(id));
}

function drawCodex(x, y, width) {
    const mode = G.week.settings.codex;
    if (mode === 'off') {
        paragraph(S.codex.offNote, x + 10, y + 24, width - 20, C.dim);
        return;
    }
    FAULT_IDS.forEach((id, i) => {
        const col = i < 10 ? 0 : 1;
        const rowY = y + 22 + (i % 10) * 12;
        const open = unlocked(id);
        const label = open ? S.faults[id] : S.codex.locked;
        if (button(x + 10 + col * 202, rowY, 196, 11, label.slice(0, 32), { color: G.codexId === id ? C.gold : open ? C.text : C.dim, disabled: !open, sound: null })) G.codexId = id;
    });
    const id = G.codexId && unlocked(G.codexId) ? G.codexId : null;
    const detailY = y + 146;
    if (!id) {
        paragraph(S.codex.lockedNote, x + 10, detailY, width - 20, C.dim);
        return;
    }
    const [shows, confirm, fix] = S.codex.entries[id];
    let lineY = detailY;
    for (const [label, value] of [[S.codex.shows, shows], [S.codex.confirm, confirm], [S.codex.fix, fix]]) {
        text(label, x + 10, lineY, C.gold);
        lineY += paragraph(value, x + 70, lineY, width - 80);
    }
}

export function drawBook() {
    const x = 30;
    const y = 20;
    const width = 420;
    const height = 234;
    panel(x, y, width, height);
    if (G.bookPage === CODEX_TAB) {
        text(`${S.book.title}: ${S.codex.title}`, x + 10, y + 8, C.gold);
        drawCodex(x, y, width);
    } else {
        const [title, lines] = S.book.pages[G.bookPage];
        text(`${S.book.title}: ${title}`, x + 10, y + 8, C.gold);
        let lineY = y + 24;
        for (const line of lines) lineY += paragraph(line, x + 10, lineY, width - 20) + 3;
    }
    S.book.tabs.forEach((tab, i) => {
        if (button(x + 10 + i * 62, y + height - 18, 58, 14, tab, { align: 'center', color: i === G.bookPage ? C.gold : C.text })) G.bookPage = i;
    });
    if (button(x + width - 62, y + height - 18, 52, 14, S.book.close, { align: 'center' })) G.panel = 'bench';
    swallowClick();
}
