// The evening: money, reviews and what was really wrong. Then the end of the week.
import { S, fill, personaText } from '../data/strings.en.js';
import { G, nextDay, chooseDifficulty } from '../game.js';
import { stars, verdictKey } from '../sim/week.js';
import { C, H, W, rect, text, centered, button } from '../ui.js';

const GOOD = new Set(['fair', 'free', 'pad', 'invent', 'unfixed_free', 'advised', 'warranty_ok']);

const pickReview = (entry, index) => {
    const list = S.reviews[entry.outcome];
    return list[(index + entry.paid + entry.persona.length) % list.length];
};

export function drawDayEnd() {
    const summary = G.summary;
    const week = G.week;
    rect(0, 0, W, H, C.ink);
    centered(fill(S.dayEnd.title, { day: S.days[summary.dayNo - 1].toUpperCase() }), W / 2, 4, C.gold);
    const totals = [
        fill(S.dayEnd.earned, { value: summary.earned }),
        fill(S.dayEnd.spent, { value: summary.spent }),
        summary.rent ? fill(S.dayEnd.rent, { value: summary.rent }) : null,
        fill(S.dayEnd.money, { value: summary.money }),
        fill(S.dayEnd.rating, { value: stars(summary.rep).toFixed(1) }),
    ].filter(Boolean);
    centered(totals.join('  '), W / 2, 15, C.dim);
    if (summary.onRack) centered(fill(S.dayEnd.rack, { n: summary.onRack }), W / 2, 25, C.bad);

    const rows = week.ledger.slice(0, 8);
    let y = 36;
    const rowH = rows.length > 7 ? 25 : 28;
    rows.forEach((entry, index) => {
        const info = personaText(entry.persona);
        const paid = `€${entry.paid}${entry.late ? ` ${S.dayEnd.late}` : ''}`;
        rect(10, y, W - 20, rowH - 2, C.panel);
        text(info.name, 16, y + 2, C.gold);
        text(fill(S.dayEnd.fault, { fault: entry.faults.map((f) => S.faults[f]).join(' + ') }).slice(0, 46), 102, y + 2, C.dim);
        text(paid, W - 16 - paid.length * 6, y + 2, entry.paid > 0 ? C.good : C.dim);
        text(`"${pickReview(entry, index)}"`, 16, y + 12, GOOD.has(entry.outcome) ? C.text : C.bad);
        y += rowH;
    });

    const label = week.finished ? S.dayEnd.finish : S.dayEnd.next;
    if (button(W / 2 - 90, 250, 180, 17, label, { align: 'center', color: C.good })) nextDay();
}

export function drawWeekEnd() {
    const week = G.week;
    rect(0, 0, W, H, C.ink);
    centered(S.weekEnd.title, W / 2, 80, C.gold);
    const key = verdictKey(week);
    centered(S.weekEnd.verdicts[key], W / 2, 104, key === 'broke' || key === 'crook' || key === 'doomed' ? C.bad : C.good);
    centered(fill(S.weekEnd.cash, { value: week.money }), W / 2, 128);
    centered(fill(S.weekEnd.rating, { value: stars(week.rep).toFixed(1) }), W / 2, 142);
    if (button(W / 2 - 60, 176, 120, 18, S.weekEnd.again, { align: 'center', color: C.good })) chooseDifficulty();
}
