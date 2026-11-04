// The one repair you never do. A white flash, then the consequences.
import { S } from '../data/strings.en.js';
import { G, billCustomer } from '../game.js';
import { C, H, W, rect, centered, paragraph, button, swallowClick } from '../ui.js';

export function drawZap() {
    if (G.overlayTime < 0.35) {
        rect(0, 0, W, H, Math.floor(G.overlayTime * 30) % 2 === 0 ? '#ffffff' : '#fff2b8');
        swallowClick();
        return;
    }
    rect(0, 0, W, H, C.ink);
    centered(S.zap.title, W / 2, 66, C.bad);
    let y = 90;
    for (const line of S.zap.lines) y += paragraph(line, 70, y, 340) + 4;
    y += 6;
    paragraph(S.zap.real, 70, y, 340, C.gold);
    if (button(W / 2 - 50, 196, 100, 16, S.zap.button, { align: 'center' })) {
        G.overlay = null;
        billCustomer('free');
    }
    swallowClick();
}
