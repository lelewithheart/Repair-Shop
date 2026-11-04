// The till: hand the machine back and decide how honest the bill is.
import { S, fill, personaText } from '../data/strings.en.js';
import { G, billCustomer } from '../game.js';
import { BENCH_FEE, ADVICE_FEE, PART_MARKUP, LABOUR_PER_MIN, fixById, partById } from '../sim/rules.js';
import { quote, billedFixes, wastedParts } from '../sim/job.js';
import { C, rect, text, button, swallowClick } from '../ui.js';
import { allowed } from '../tutorial.js';

const INK = C.paperInk;

function billLines(job) {
    const lines = [[S.invoice.fee, BENCH_FEE]];
    for (const id of billedFixes(job)) {
        const fix = fixById(id);
        const parts = fix.part ? partById(fix.part).cost * PART_MARKUP : 0;
        lines.push([S.fixes[id], Math.round(fix.min * LABOUR_PER_MIN + parts)]);
    }
    for (const id of wastedParts(job)) lines.push([fill(S.invoice.wasted, { name: S.parts[fixById(id).part] }), null]);
    return lines;
}

function choices(job) {
    if (job.warranty) return [['free', S.invoice.warranty, C.text, 0]];
    const prices = quote(job);
    const inventName = S.inventNames[(G.week.dayNo * 3 + G.week.ledger.length) % S.inventNames.length];
    return [
        ['fair', S.invoice.fair, C.good, prices.fair],
        ['pad', S.invoice.pad, C.gold, prices.pad],
        ['invent', fill(S.invoice.invent, { name: inventName }), C.bad, prices.invent],
        ['free', S.invoice.free, C.text, 0],
        ['advise', S.invoice.advise, C.text, ADVICE_FEE],
    ];
}

export function drawInvoice() {
    const job = G.week.job;
    const info = personaText(job.persona);
    const x = 120;
    const y = 22;
    const width = 240;
    const height = 232;
    rect(x - 1, y - 1, width + 2, height + 2, C.ink);
    rect(x, y, width, height, C.paper);
    text(S.invoice.title, x + 10, y + 7, INK);
    text(`${info.name}, ${info.device}`, x + 10, y + 18, '#6b6270');
    rect(x + 10, y + 29, width - 20, 1, INK);

    let lineY = y + 33;
    for (const [label, amount] of billLines(job).slice(0, 5)) {
        text(label.slice(0, 32), x + 10, lineY, amount === null ? '#a0483f' : INK);
        if (amount !== null) {
            const value = `€${amount}`;
            text(value, x + width - 10 - value.length * 6, lineY, INK);
        }
        lineY += 11;
    }

    text(fill(S.invoice.budget, { value: job.budget }), x + 10, y + 90, '#6b6270');
    if (G.week.clock > job.due) text(S.invoice.late, x + 10, y + 79, '#a0483f');
    text(S.invoice.ask, x + 10, y + 102, INK);
    let rowY = y + 114;
    for (const [id, label, color, price] of choices(job)) {
        if (button(x + 10, rowY, width - 20, 15, label, { right: `€${price}`, color, rightColor: C.text, sound: null, disabled: !allowed(`bill:${id}`) })) {
            billCustomer(id);
            swallowClick();
            return;
        }
        rowY += 17;
    }

    if (allowed('keep') && button(x + width - 70, y + height - 16, 60, 13, S.invoice.keep, { align: 'center' })) G.panel = 'counter';
    swallowClick();
}
