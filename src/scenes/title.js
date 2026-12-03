// The start screen, shown over the empty shop.
import { S } from '../data/strings.en.js';
import { chooseDifficulty, resumeWeek, hasSave } from '../game.js';
import { C, W, ui, centered, panel, paragraph, button, text, discordButton } from '../ui.js';
import { drawText } from '../render/font.js';
import { drawRoomBack, drawCounter } from '../render/room.js';

export function drawTitle() {
    drawRoomBack(true);
    drawCounter();
    panel(70, 36, 340, 200);

    const ctx = ui.ctx;
    ctx.save();
    ctx.scale(3, 3);
    drawText(ctx, S.title, Math.round((W / 3 - S.title.length * 6) / 2), 16, C.gold);
    ctx.restore();
    centered(S.subtitle, W / 2, 76, C.dim);

    let y = 94;
    for (const line of S.intro) y += paragraph(line, 84, y, 312) + 6;

    if (hasSave()) {
        if (button(W / 2 - 150, 204, 146, 20, S.resume, { align: 'center', color: C.good, sound: 'door' })) resumeWeek();
        if (button(W / 2 + 4, 204, 146, 20, S.fresh, { align: 'center', sound: 'door' })) chooseDifficulty();
    } else if (button(W / 2 - 80, 204, 160, 20, S.start, { align: 'center', color: C.good, sound: 'door' })) {
        chooseDifficulty();
    }
    text('M: sound', 78, 226, C.dim);
    discordButton(W / 2 - 90, 243, 180, 20);
}
