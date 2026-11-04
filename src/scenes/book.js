// The handbook: uncle's notes on where to look, limits, viruses and house rules.
import { S } from '../data/strings.en.js';
import { G } from '../game.js';
import { C, panel, text, paragraph, button, swallowClick } from '../ui.js';

export function drawBook() {
    const x = 30;
    const y = 24;
    const width = 420;
    const height = 226;
    panel(x, y, width, height);
    const [title, lines] = S.book.pages[G.bookPage];
    text(`${S.book.title}: ${title}`, x + 10, y + 8, C.gold);
    let lineY = y + 24;
    for (const line of lines) lineY += paragraph(line, x + 10, lineY, width - 20) + 3;
    S.book.pages.forEach((_, i) => {
        if (button(x + 10 + i * 26, y + height - 20, 22, 14, String(i + 1), { align: 'center', color: i === G.bookPage ? C.gold : C.text })) G.bookPage = i;
    });
    if (button(x + width - 72, y + height - 20, 62, 14, S.book.close, { align: 'center' })) G.panel = 'bench';
    swallowClick();
}
