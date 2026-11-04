// The shelf: new parts and test parts have to be carried to the bench.
import { S, fill } from '../data/strings.en.js';
import { G, showToast } from '../game.js';
import { PARTS, SPARES, TAKE_MIN, RUSH_MIN } from '../sim/rules.js';
import { takePart, returnPart, rushOrder, rushPrice, isClosed } from '../sim/week.js';
import { C, text, panel, button, swallowClick } from '../ui.js';
import { play } from '../audio.js';

export function drawShelf() {
    const week = G.week;
    const x = 20;
    const y = 22;
    const width = 440;
    const full = week.tray.length >= 3;
    const closed = isClosed(week);
    panel(x, y, width, 232);
    text(S.shelf.title, x + 8, y + 6, C.gold);
    text(S.shelf.hint, x + 60, y + 6, C.dim);

    text(S.shelf.parts, x + 8, y + 20, C.dim);
    PARTS.forEach((part, i) => {
        const count = week.stock[part.id];
        const rowY = y + 31 + i * 17;
        text(S.parts[part.id], x + 8, rowY + 3, count ? C.text : C.dim);
        text(`x${count}`, x + 106, rowY + 3, count ? C.good : C.bad);
        if (count) {
            if (button(x + 130, rowY, 78, 14, S.shelf.take, { align: 'center', right: '', disabled: full || closed, sound: null })) {
                takePart(week, part.id);
                play('click');
            }
        } else if (button(x + 130, rowY, 78, 14, fill(S.shelf.rush, { cost: rushPrice(week, part.id) }), { align: 'center', color: C.gold, disabled: full || closed, sound: null })) {
            rushOrder(week, part.id);
            play('cash');
            showToast(`Courier took ${RUSH_MIN} minutes.`, C.gold);
        }
    });

    const rightX = x + 222;
    text(S.shelf.spares, rightX, y + 20, C.dim);
    SPARES.forEach((id, i) => {
        const taken = week.tray.includes(id);
        const rowY = y + 31 + i * 17;
        text(S.parts[id], rightX, rowY + 3, taken ? C.dim : C.text);
        if (button(rightX + 110, rowY, 78, 14, S.shelf.take, { align: 'center', disabled: taken || full || closed, sound: null })) {
            takePart(week, id);
            play('click');
        }
    });

    text(`${S.shelf.tray} (${TAKE_MIN}m each)`, rightX, y + 92, C.dim);
    week.tray.forEach((id, i) => {
        const rowY = y + 103 + i * 17;
        text(S.parts[id], rightX, rowY + 3, C.gold);
        if (button(rightX + 110, rowY, 78, 14, S.shelf.back_item, { align: 'center' })) returnPart(week, i);
    });

    if (button(x + width - 70, y + 212, 62, 14, S.shelf.back, { align: 'center' })) G.panel = null;
    swallowClick();
}
