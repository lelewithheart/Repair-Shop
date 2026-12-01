// The morning: the post, then buying parts and tools before opening.
import { S, fill, newsText } from '../data/strings.en.js';
import { G, openShop } from '../game.js';
import { PARTS, UPGRADES, partCost } from '../sim/rules.js';
import { buyPart, buyUpgrade } from '../sim/week.js';
import { C, H, W, rect, text, centered, paragraph, panel, button } from '../ui.js';
import { drawTip } from '../tutorial.js';
import { play } from '../audio.js';

export function drawMorning() {
    const week = G.week;
    rect(0, 0, W, H, C.ink);
    centered(`${S.news.title}. ${S.days[week.dayNo - 1]} (${S.difficulty.tag[week.settings.id]})`, W / 2, 5, C.gold);
    centered(`Cash €${week.money}`, W / 2, 16, C.text);

    panel(10, 28, 460, 42);
    let y = 32;
    if (!week.news.length) text(S.news.none, 16, y, C.dim);
    for (const item of week.news.slice(0, 3)) y += paragraph(newsText(item), 16, y, 448, C.bad);

    text(S.news.shop, 12, 75, C.gold);
    PARTS.forEach((part, i) => {
        const cost = partCost(part.id, week.upgrades);
        const label = `${S.parts[part.id]} (${fill('{n}', { n: week.stock[part.id] })})`;
        if (button(10, 86 + i * 17, 226, 15, label, { right: `€${cost}`, disabled: week.money < cost, sound: 'cash' })) buyPart(week, part.id);
    });

    text(S.news.tools, 246, 75, C.gold);
    UPGRADES.forEach((upgrade, i) => {
        const owned = week.upgrades.includes(upgrade.id);
        const [name, blurb] = S.upgrades[upgrade.id];
        const rowY = 86 + i * 25;
        if (button(244, rowY, 226, 13, name, { right: owned ? S.news.owned : `€${upgrade.cost}`, disabled: owned || week.money < upgrade.cost, sound: 'cash' })) {
            if (buyUpgrade(week, upgrade.id)) play('fix');
        }
        text(blurb, 248, rowY + 14, C.dim);
    });

    if (!G.tip && button(W / 2 - 50, 248, 100, 18, S.news.go, { align: 'center', color: C.good, sound: 'door' })) openShop();
    drawTip();
}
