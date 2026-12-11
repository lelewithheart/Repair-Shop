// The shop floor: people walking, the stations and the customer dialog.
import { S, fill, complaintOf, personaText, answerOf, clockText } from '../data/strings.en.js';
import { PERSONAS } from '../data/personas.js';
import { G, SPOTS, updateWalker, walkTo, takeJob, refuseJob, leaveShop, pollCustomers, groupOf } from '../game.js';
import { characterSprite, PLAYER_LOOK, CHAR_W, CHAR_H } from '../render/sprites.js';
import { drawRoomBack, drawCounter } from '../render/room.js';
import { DAY_END, QUESTION_MIN, rackSize } from '../sim/rules.js';
import { isClosed, stars, askQuestion, rackFull, dueCustomer } from '../sim/week.js';
import { C, H, W, ui, rect, text, centered, paragraph, panel, button, over, clickedIn, swallowClick } from '../ui.js';
import { play } from '../audio.js';
import { allowed, advance, drawTutorial, drawTip, showTip, tutorialActive } from '../tutorial.js';
import { drawBench } from './bench.js';
import { drawShelf } from './shelf.js';
import { drawCounterPanel, drawPicker } from './counter.js';
import { drawInvoice } from './invoice.js';
import { drawZap } from './zap.js';
import { drawBook } from './book.js';
import { drawMini } from './minigame.js';

const STATIONS = [
    { id: 'counter', x: 62, y: 164, w: 116, h: 50, tagX: 72, tagY: 216, spot: 'counter' },
    { id: 'bench', x: 222, y: 70, w: 130, h: 96, tagX: 285, tagY: 60, spot: 'bench' },
    { id: 'shelf', x: 366, y: 42, w: 100, h: 122, tagX: 416, tagY: 32, spot: 'shelf' },
];

const lookOf = (job) => PERSONAS.find((p) => p.id === job.persona).look;

export function drawHud() {
    const week = G.week;
    rect(0, 0, W, 16, C.ink);
    const late = week.clock >= DAY_END - 60;
    text(clockText(Math.min(week.clock, DAY_END)), 6, 4, isClosed(week) ? C.bad : late ? C.gold : C.text);
    text(fill(S.hud.day, { n: week.dayNo }), 42, 4, C.dim);
    text(`€${week.money}`, 108, 4, C.gold);
    text(`${stars(week.rep).toFixed(1)}/5`, 156, 4, C.good);
    text(fill(S.hud.rack, { n: week.rack.length, max: rackSize(week.upgrades) }), 204, 4, C.dim);
    if (dueCustomer(week) && !G.customer && Math.floor(performance.now() / 500) % 2 === 0) text(S.hud.bell, 300, 4, C.gold);
}

function drawHint() {
    rect(0, H - 12, W, 12, C.ink);
    let hint = '';
    const week = G.week;
    if (G.phase === 'arriving') hint = S.hints.waiting;
    if (G.phase === 'intake') hint = S.hints.intake;
    if (G.phase === 'idle') hint = isClosed(week) ? S.hints.closed : week.rack.length ? S.hints.work : S.hints.empty;
    if (G.phase === 'reaction') hint = S.hints.reaction;
    if (G.panel === 'bench' && !isClosed(week)) hint = G.tool === 'meter' ? S.bench.meterHint : S.bench.handHint;
    text(hint, 6, H - 10, isClosed(week) ? C.gold : C.dim);
}

function frameOf(actor) {
    if (!actor.target) return 0;
    return 1 + (Math.floor(actor.step * 7) % 2);
}

function drawActor(look, actor, back) {
    const sprite = characterSprite(look, frameOf(actor), back);
    ui.ctx.drawImage(sprite, Math.round(actor.x - CHAR_W), Math.round(actor.y - CHAR_H * 2), CHAR_W * 2, CHAR_H * 2);
}

function drawPortrait(look, x, y) {
    rect(x, y, 44, 44, '#3a4560');
    ui.ctx.drawImage(characterSprite(look, 0, false), 0, 0, 14, 14, x + 1, y + 1, 42, 42);
}

function drawIntake(job, x, y) {
    let textY = y + 18;
    textY += paragraph(complaintOf(job, groupOf(job)), x + 56, textY, 226) + 2;
    for (const key of job.answers) textY += paragraph(`"${answerOf(job, key)}"`, x + 8, textY, 276, C.gold);
    const tags = job.mods.map((m) => S.modTags[m]).join(' ');
    text(`${job.spec.year}  ${tags}`.slice(0, 44), x + 8, y + 52 + 40, C.dim);
    if (!tutorialActive() && !job.warranty) {
        Object.keys(S.intake.ask).forEach((key, i) => {
            const asked = job.answers.includes(key);
            if (button(x + 6 + i * 94, y + 104, 90, 13, S.intake.ask[key], { disabled: asked, right: asked ? '' : `${QUESTION_MIN}m` })) askQuestion(G.week, job, key);
        });
    }
    const full = rackFull(G.week);
    if (button(x + 56, y + 120, 72, 14, full ? S.intake.full : S.intake.accept, { align: 'center', color: C.good, disabled: full || !allowed('accept') })) {
        takeJob();
        return;
    }
    if (button(x + 134, y + 120, 72, 14, S.intake.decline, { align: 'center', disabled: !allowed('decline') })) refuseJob();
}

function drawDialog() {
    const job = G.customer.job;
    const info = personaText(job.persona);
    const x = 186;
    const y = 114;
    panel(x, y, 288, 140);
    drawPortrait(lookOf(job), x + 6, y + 6);
    text(`${info.name}, ${info.device}`, x + 56, y + 6, C.gold);
    if (G.phase === 'intake') drawIntake(job, x, y);
    else paragraph(G.reaction, x + 56, y + 18, 226);
}

function drawStations() {
    if ((G.phase !== 'idle') || G.panel || G.player.target) return;
    for (const station of STATIONS) {
        const usable = allowed(station.id);
        const hover = usable && over(station.x, station.y, station.w, station.h);
        const label = S.stations[station.id];
        const w = label.length * 6 + 6;
        rect(station.tagX - w / 2, station.tagY, w, 11, hover ? C.gold : C.ink);
        centered(label, station.tagX, station.tagY + 2, hover ? C.ink : C.text);
        if (usable && clickedIn(station.x, station.y, station.w, station.h)) {
            play('click');
            walkTo(G.player, SPOTS[station.spot], () => openStation(station.id));
        }
    }
}

function openStation(id) {
    const week = G.week;
    G.player.back = id !== 'counter';
    advance(id);
    if (id === 'bench') {
        G.panel = week.job ? 'bench' : week.rack.length ? 'picker' : null;
        if (week.job && week.tutorialDone) showTip('meter');
    }
    if (id === 'counter') G.panel = 'counter';
    if (id === 'shelf') {
        G.panel = 'shelf';
        if (week.tutorialDone) showTip('shelf');
    }
}

function drawToast() {
    const toast = G.toast;
    if (!toast) return;
    rect(0, H - 12, W, 12, C.panelEdge);
    centered(toast.message, W / 2, H - 10, toast.color ?? C.text);
}

export function updateShop(dt) {
    updateWalker(G.player, dt, 150);
    if (G.customer) updateWalker(G.customer, dt, 110);
    if (G.toast) {
        G.toast.left -= dt;
        if (G.toast.left <= 0) G.toast = null;
    }
    if (G.overlay === 'zap') G.overlayTime += dt;
    ui.blink = Math.floor(performance.now() / 500) % 2 === 0;
    pollCustomers();
}

export function drawShopRoom() {
    drawRoomBack(Boolean(G.week?.job));
    drawActor(PLAYER_LOOK, G.player, G.player.back);
    drawCounter();
    if (G.customer) {
        const atCounter = G.phase === 'intake' || G.phase === 'reaction';
        drawActor(lookOf(G.customer.job), G.customer, atCounter);
    }
}

export function drawShop(dt) {
    drawShopRoom();
    drawHud();
    drawHint();
    if (G.tip) {
        drawTip();
        return;
    }
    // A mini-game sits on top: the bench behind it must not see the click, and every panel
    // swallows clicks at its end, so the click is held back here and handed to the mini-game.
    const miniClick = G.mini ? ui.clicked : false;
    if (G.mini) ui.clicked = false;
    if (G.phase === 'intake' || G.phase === 'reaction') drawDialog();
    drawStations();
    if (G.panel === 'bench') drawBench();
    else if (G.panel === 'shelf') drawShelf();
    else if (G.panel === 'counter') drawCounterPanel();
    else if (G.panel === 'picker') drawPicker();
    else if (G.panel === 'invoice') drawInvoice();
    else if (G.panel === 'book') drawBook();
    drawToast();
    drawTutorial();
    if (G.mini) {
        ui.clicked = miniClick;
        drawMini(dt);
    } else if (G.overlay === 'zap') drawZap();
    else if (G.phase === 'reaction' && !G.panel && ui.clicked) {
        swallowClick();
        leaveShop();
    }
}
