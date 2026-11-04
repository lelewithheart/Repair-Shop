// The counter panel: the rack of machines, handing back, waiting and closing up.
// Also the picker that chooses which machine goes on the bench.
import { S, fill, personaText, clockText } from '../data/strings.en.js';
import { G, canClose, closeShop } from '../game.js';
import { waitForNext, selectJob, nextArrival, isClosed } from '../sim/week.js';
import { C, text, panel, button, swallowClick } from '../ui.js';
import { allowed, advance, tutorialActive } from '../tutorial.js';

function rackRow(job, x, y, width, label, onClick, disabled = false) {
    const info = personaText(job.persona);
    const late = G.week.clock > job.due;
    text(`${info.name}, ${info.device}`.slice(0, 30), x, y + 3, job === G.week.job ? C.gold : C.text);
    const due = late ? S.bench.late : fill(S.bench.due, { time: clockText(job.due) });
    text(due, x + 186, y + 3, late ? C.bad : C.dim);
    if (button(x + width - 76, y, 72, 14, label, { align: 'center', disabled })) onClick();
}

export function drawCounterPanel() {
    const week = G.week;
    const x = 40;
    const y = 30;
    const width = 400;
    panel(x, y, width, 196);
    text(S.counter.title, x + 8, y + 6, C.gold);
    text(S.counter.rack, x + 8, y + 18, C.dim);
    if (!week.rack.length) text(S.counter.empty, x + 8, y + 32, C.dim);
    week.rack.forEach((job, i) => {
        rackRow(job, x + 8, y + 32 + i * 17, width - 12, S.counter.handback, () => {
            week.job = job;
            advance('handback');
            G.panel = 'invoice';
        }, !allowed('handback'));
    });

    const free = !tutorialActive();
    if (nextArrival(week) && !isClosed(week)) {
        if (button(x + 8, y + 150, 200, 16, S.counter.wait, { align: 'center', disabled: !free })) {
            waitForNext(week);
            G.panel = null;
        }
    }
    if (canClose(week) && button(x + 8, y + 172, 200, 16, S.counter.close, { align: 'center', color: C.gold, disabled: !free })) {
        closeShop();
        return;
    }
    if (free && button(x + width - 70, y + 174, 62, 14, S.counter.back, { align: 'center' })) G.panel = null;
    swallowClick();
}

export function drawPicker() {
    const week = G.week;
    const x = 40;
    const y = 50;
    const width = 400;
    panel(x, y, width, 130);
    text(S.bench.pickTitle, x + 8, y + 6, C.gold);
    week.rack.forEach((job, i) => {
        rackRow(job, x + 8, y + 22 + i * 17, width - 12, 'WORK', () => {
            selectJob(week, job);
            G.panel = 'bench';
        });
    });
    if (button(x + width - 70, y + 110, 62, 14, S.counter.back, { align: 'center' })) G.panel = null;
    swallowClick();
}
