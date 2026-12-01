// The bench: the open machine, the monitor, the meter, the tray and your notes.
import { S, fill, lineText, personaText, answerOf } from '../data/strings.en.js';
import { G, showToast } from '../game.js';
import { runCheck, runFix, fixMinutes, hasPart, isClosed, needsSpare, checkLocked, useTip, tipAvailable, dueCustomer } from '../sim/week.js';
import { measureState, suspects } from '../sim/help.js';
import { fixById, checkMinutes, checkById } from '../sim/rules.js';
import { C, ui, rect, text, centered, panel, paragraph, button, over, clickedIn, swallowClick, W } from '../ui.js';
import { wrap, LINE_H } from '../render/font.js';
import { play } from '../audio.js';
import { allowed, advance, tutorialActive, tutorialMenuRow } from '../tutorial.js';
import { startMini } from './minigame.js';

// Clickable parts of the machine: position and what the hands can do there.
const PARTS = [
    { id: 'ram', x: 166, y: 38, w: 28, h: 76, items: ['c:inspect_ram', 'f:reseat', 'c:tryram', 'f:newram'] },
    { id: 'cooler', x: 90, y: 36, w: 60, h: 60, items: ['c:inspect_cooler', 'f:dustclean', 'f:repaste', 'f:newfan'] },
    { id: 'gpu', x: 24, y: 124, w: 186, h: 26, items: ['c:inspect_gpu', 'f:gpucable', 'c:trygpu', 'f:newgpu'] },
    { id: 'battery', x: 214, y: 152, w: 20, h: 20, items: ['f:newbat'] },
    { id: 'psu', x: 14, y: 196, w: 110, h: 54, items: ['c:inspect_psu', 'c:swap', 'f:newpsu', 'f:openpsu'] },
    { id: 'ssd', x: 134, y: 196, w: 78, h: 54, items: ['c:inspect_ssd', 'f:satacable', 'f:clone', 'f:newssd', 'f:restore'] },
    { id: 'rear', x: 218, y: 196, w: 30, h: 54, items: ['c:rear', 'f:switch', 'f:port'] },
    { id: 'board', x: 14, y: 24, w: 230, h: 166, items: ['c:inspect_headers', 'c:inspect_board', 'f:reheader', 'f:cpucable', 'f:recap', 'f:newboard'] },
];

const PINS = [
    { id: 'meter_12', x: 214, y: 84, color: '#e2c26b' },
    { id: 'meter_5', x: 214, y: 96, color: '#d0453c' },
    { id: 'meter_33', x: 214, y: 108, color: '#e08a3c' },
];

const SOFTWARE = ['stress', 'drive', 'memtest', 'scan'];

function check(id) {
    const job = G.week.job;
    const fresh = job.results[id] && !job.results[id].stale;
    const result = runCheck(G.week, id);
    if (!result) return;
    if (!fresh) play('test');
    advance(id);
}

function applyFix(id, good) {
    const message = runFix(G.week, id, good);
    if (!message) return;
    advance(`fix:${id}`);
    if (message === 'fix.zap') {
        play('zap');
        G.panel = null;
        G.overlay = 'zap';
        G.overlayTime = 0;
        return;
    }
    play('fix');
    showToast(S.fixMessages[message]);
}

function fix(id) {
    if (!hasPart(G.week, id)) {
        showToast(S.hints.fetch, C.gold);
        return;
    }
    const { mini } = fixById(id);
    if (mini && (id !== 'recap' || G.week.job.device.board === 'caps')) startMini(mini, (good) => applyFix(id, good));
    else applyFix(id, true);
}

function drawCooler(job, x, y, spinning) {
    const dusty = job.results.inspect_cooler && job.device.dust;
    rect(x, y, 60, 60, '#3e404c');
    for (let i = 0; i < 6; i++) rect(x + 2, y + 4 + i * 9, 56, 4, dusty ? '#8a8578' : '#6c7580');
    const angle0 = spinning ? performance.now() / 45 : 0.6;
    const cx = x + 30;
    const cy = y + 30;
    const blades = job.spec.cooler === 'tower' ? 7 : 5;
    for (let i = 0; i < blades; i++) {
        const angle = angle0 + (i * Math.PI * 2) / blades;
        for (let r = 5; r < 22; r += 2) rect(Math.round(cx + Math.cos(angle) * r), Math.round(cy + Math.sin(angle) * r), 3, 3, '#2a2b34');
    }
    rect(cx - 4, cy - 4, 8, 8, '#9aa3ad');
}

function drawLeds(power) {
    ['CPU', 'RAM', 'VGA', 'BOOT'].forEach((name, i) => {
        const y = 40 + i * 10;
        const lit = power && power.led === name;
        rect(202, y + 1, 5, 5, lit ? '#ff5a4a' : '#2c1a1a');
        text(name, 209, y, lit ? C.bad : '#b9d8c8');
    });
}

function drawRam(job) {
    const { spec, device } = job;
    const color = spec.ramColor ?? '#2f6fa0';
    const raised = job.results.inspect_ram && device.ram === 'loose';
    rect(166, 38, 28, 76, '#00000044');
    const sticks = spec.ramSticks === 4 ? [167, 174, 181, 188] : [169, 181];
    const w = spec.ramSticks === 4 ? 5 : 9;
    sticks.forEach((x, i) => {
        const lift = raised && i === 1 ? 3 : 0;
        rect(x, 40 - lift, w, 72, color);
        for (let y = 44; y < 108; y += 10) rect(x + 1, y - lift, w - 2, 5, '#16232e');
    });
}

function drawMachine(job) {
    const power = job.screen;
    const board = job.spec.boardColor ?? '#1f5a48';
    rect(6, 20, 246, 234, '#1c1b24');
    rect(14, 24, 230, 166, board);
    for (let x = 20; x < 240; x += 26) rect(x, 24, 1, 166, '#00000022');
    for (let y = 30; y < 190; y += 22) rect(14, y, 230, 1, '#00000022');

    drawCooler(job, 90, 36, power && power.fans);
    drawRam(job);
    drawLeds(power);

    if (job.results.inspect_board && job.device.board === 'caps') {
        [[60, 50], [70, 66], [58, 84]].forEach(([x, y]) => {
            rect(x, y, 8, 9, '#c9c6cf');
            rect(x + 1, y - 2, 6, 2, '#e8c26b');
        });
    } else {
        [[60, 50], [70, 66], [58, 84]].forEach(([x, y]) => rect(x, y, 8, 9, '#9aa3ad'));
    }

    if (job.spec.hasGpu) {
        rect(24, 124, 176, 26, '#2a2b34');
        rect(28, 128, 150, 18, '#3e404c');
        for (let x = 34; x < 172; x += 12) rect(x, 130, 6, 14, '#2a2b34');
        const loose = job.results.inspect_gpu && job.device.gpuPower !== 'ok';
        rect(loose ? 208 : 200, loose ? 120 : 126, 10, 12, '#d0b23c');
    } else {
        rect(24, 134, 176, 6, '#00000044');
    }

    rect(214, 78, 22, 42, '#00000066');
    PINS.forEach((pin) => {
        const hot = G.tool === 'meter' && over(pin.x, pin.y, 18, 9);
        rect(pin.x, pin.y, 18, 9, hot ? '#ffffff' : pin.color);
    });

    rect(216, 154, 16, 16, '#b4bcc4');
    rect(219, 157, 10, 10, '#d5dbe0');

    rect(14, 196, 110, 54, '#2a2b34');
    rect(18, 200, 102, 46, '#3e404c');
    centered('PSU', 69, 218, '#c9c6cf');
    rect(134, 196, 78, 54, '#2f3a4a');
    rect(138, 200, 70, 46, '#42516a');
    centered('DRIVE', 173, 218, '#c9c6cf');

    rect(218, 196, 30, 54, '#2a2b34');
    text('BACK', 220, 199, '#c9c6cf');
    const known = job.results.rear && !job.results.rear.stale;
    rect(224, 214, 16, 24, '#101016');
    if (known) rect(226, job.device.switchOn ? 216 : 226, 12, 10, job.device.switchOn ? '#86d67a' : '#ff7a6b');
}

function drawScreen(job) {
    const x = 266;
    const y = 24;
    const w = 124;
    const h = 80;
    rect(262, 20, 132, 92, '#3e404c');
    rect(x, y, w, h, '#050508');
    const state = job.screen?.screen;
    if (state === 'nosignal') centered('NO SIGNAL', x + w / 2, y + 36, '#7fb3c8');
    if (state === 'noboot') {
        text('No boot device', x + 8, y + 16);
        text('found.', x + 8, y + 27);
    }
    if (state === 'desktop' || state === 'unstable') {
        rect(x, y, w, h, '#3f7d9e');
        rect(x, y + h - 9, w, 9, '#23303f');
        rect(x + 8, y + 8, 10, 10, '#e0a23c');
        rect(x + 8, y + 24, 10, 10, '#86d67a');
    }
    if (state === 'unstable') centered(ui.blink ? 'Not responding' : '', x + w / 2, y + 36, '#ffffff');
}

function noteLines(job) {
    const out = [];
    job.answers.forEach((key) => wrap(`"${answerOf(job, key)}"`, 196).forEach((value) => out.push({ value, color: C.dim })));
    for (const result of job.notes) {
        const stale = !result.hint && (job.results[result.id] !== result || result.stale);
        if (!result.hint) out.push({ value: `${S.checks[result.id]}${stale ? ` ${S.bench.old}` : ''}`, color: stale ? C.dim : C.gold });
        if (result.hint) {
            wrap(result.hint, 196).forEach((value) => out.push({ value, color: C.gold }));
            continue;
        }
        result.lines.forEach((line) => {
            const bad = !stale && G.week.settings.colors && measureState(line) === 'bad';
            wrap(lineText(line), 196).forEach((value) => out.push({ value, color: stale ? C.dim : bad ? C.bad : C.text }));
        });
    }
    return out;
}

function drawNotes(job) {
    rect(262, 134, 212, 88, C.ink);
    const lines = noteLines(job);
    if (!lines.length) {
        wrap(S.bench.empty, 196).forEach((l, i) => text(l, 268, 139 + i * LINE_H, C.dim));
        return;
    }
    lines.slice(-8).forEach((l, i) => text(l.value, 268, 139 + i * LINE_H, l.color));
}

function askTip() {
    const week = G.week;
    const hint = useTip(week);
    if (!hint) return;
    play('click');
    let message = S.help.tipDone;
    if (hint.kind === 'check') message = fill(S.help.tipCheck, { name: S.checks[hint.id] });
    if (hint.kind === 'fix') message = fill(S.help.tipFix, { name: S.fixes[hint.id] });
    week.job.notes.push({ id: 'hint', hint: message, lines: [] });
    showToast(message, C.gold);
}

// Easy: the faults you already know that still fit everything you have seen.
function drawSuspects(job) {
    const week = G.week;
    const x = 14;
    const y = 24;
    const width = 230;
    panel(x, y, width, 166);
    text(S.help.suspects, x + 6, y + 5, C.gold);
    const list = suspects(job, week.solved);
    let rowY = y + 18;
    if (!week.solved.length) text(S.help.suspectsEmpty, x + 6, rowY, C.dim);
    else if (!list.length) rowY += paragraph(S.help.suspectsNone, x + 6, rowY, width - 12, C.dim);
    list.slice(0, 9).forEach((id) => {
        text(`- ${S.faults[id]}`, x + 6, rowY, C.text);
        rowY += 11;
    });
    const note = week.settings.doubles ? `${S.help.suspectsNote} ${S.help.suspectsDouble}` : S.help.suspectsNote;
    paragraph(note, x + 6, y + 130, width - 12, C.gold);
}

function drawTray() {
    const week = G.week;
    text(S.bench.tray, 264, 225, C.dim);
    const names = week.tray.map((id) => S.parts[id]).join(', ') || S.bench.trayEmpty;
    text(names.slice(0, 29), 298, 225, week.tray.length ? C.gold : C.dim);
}

function menuRow(item) {
    const [kind, id] = item.split(':');
    const week = G.week;
    if (kind === 'c') {
        const fresh = week.job.results[id] && !week.job.results[id].stale;
        const need = needsSpare(week, id);
        return { action: id, label: S.checks[id], right: fresh ? 'done' : need ? S.bench.needPart : `${checkMinutes(id, week.upgrades)}m`, color: need ? C.gold : C.text, run: () => { if (need) showToast(S.hints.fetch, C.gold); else check(id); } };
    }
    if (id === 'openpsu') return { action: `fix:${id}`, label: S.fixes[id], right: '?', color: C.bad, run: () => fix(id) };
    const missing = !hasPart(week, id);
    return { action: `fix:${id}`, label: S.fixes[id], right: missing ? S.bench.needPart : `${fixMinutes(week, id)}m`, color: missing ? C.gold : C.text, run: () => fix(id) };
}

function drawMenu() {
    const menu = G.menu;
    const part = PARTS.find((p) => p.id === menu.part);
    const rows = part.items.map(menuRow);
    const width = 170;
    const height = 18 + rows.length * 14 + 16;
    const x = Math.min(menu.x, 250 - width);
    const y = Math.min(menu.y, 252 - height);
    panel(x, y, width, height);
    text(S.partNames[part.id], x + 5, y + 4, C.gold);
    const highlight = tutorialMenuRow();
    rows.forEach((row, i) => {
        const rowY = y + 15 + i * 14;
        const usable = allowed(row.action) && (!isClosed(G.week) || row.right === 'done');
        if (highlight === i) rect(x + 2, rowY - 1, width - 4, 15, ui.blink ? C.gold : '#fff2b8');
        if (button(x + 4, rowY, width - 8, 13, row.label, { disabled: !usable, right: row.right, color: row.color, sound: null })) {
            G.menu = null;
            row.run();
        }
    });
    if (G.menu && !tutorialActive() && button(x + 4, y + height - 15, width - 8, 12, S.bench.menuClose, { align: 'center' })) G.menu = null;
}

function softwareButton(id, y, job) {
    const week = G.week;
    const fresh = job.results[id] && !job.results[id].stale;
    const disabled = checkLocked(week, id) || (!fresh && isClosed(week)) || tutorialActive();
    if (button(400, y, 74, 14, S.checks[id], { disabled, right: fresh ? 'ok' : `${checkMinutes(id, week.upgrades)}m`, sound: null })) check(id);
}

function drawSoftware(job) {
    const week = G.week;
    let y = 20;
    for (const id of SOFTWARE) {
        softwareButton(id, y, job);
        y += 15;
    }
    if (checkById('psutester') && !checkLocked(week, 'psutester')) softwareButton('psutester', y, job);
    y = 82;
    const off = isClosed(week) || tutorialActive();
    if (button(400, y, 74, 14, 'Remove', { disabled: off, right: `${fixMinutes(week, 'clean')}m`, color: C.gold, sound: null })) fix('clean');
    if (button(400, y + 15, 74, 14, 'Wipe', { disabled: off, right: `${fixMinutes(week, 'wipe')}m`, color: C.gold, sound: null })) fix('wipe');
}

function clickParts() {
    if (G.tool === 'meter') {
        for (const pin of PINS) {
            if (clickedIn(pin.x, pin.y, 18, 9)) {
                ui.clicked = false;
                if (allowed(pin.id)) check(pin.id);
                return;
            }
        }
        if (clickedIn(214, 152, 20, 20)) {
            ui.clicked = false;
            if (allowed('meter_bat')) check('meter_bat');
        }
        return;
    }
    for (const part of PARTS) {
        if (clickedIn(part.x, part.y, part.w, part.h)) {
            ui.clicked = false;
            const action = `menu:${part.id}`;
            if (!allowed(action)) return;
            advance(action);
            play('click');
            G.menu = { part: part.id, x: Math.round(ui.x), y: Math.round(ui.y) };
            return;
        }
    }
}

export function drawBench() {
    const week = G.week;
    const job = week.job;
    rect(0, 16, W, 242, '#14121c');
    const info = personaText(job.persona);
    if (!dueCustomer(week)) text(`${info.name}, ${info.device}`.slice(0, 30), 256, 4, C.dim);
    drawMachine(job);
    drawScreen(job);

    if (button(262, 116, 60, 14, S.bench.power, { align: 'center', color: C.good, disabled: !allowed('power') || Boolean(G.menu) || isClosed(week), sound: null })) {
        if (job.results.power) job.results.power.stale = true;
        check('power');
    }
    if (button(328, 116, 34, 14, S.bench.hand, { align: 'center', color: G.tool === 'hand' ? C.gold : C.text, disabled: tutorialActive() })) G.tool = 'hand';
    if (button(364, 116, 36, 14, S.bench.meter, { align: 'center', color: G.tool === 'meter' ? C.gold : C.text, disabled: tutorialActive() })) { G.tool = 'meter'; G.menu = null; }

    drawSoftware(job);
    drawNotes(job);
    drawTray();

    if (button(262, 238, 46, 14, S.bench.book, { align: 'center', disabled: tutorialActive() })) G.panel = 'book';
    if (button(312, 238, 46, 14, S.bench.switchJob, { align: 'center', disabled: tutorialActive() || week.rack.length < 2 })) G.panel = 'picker';
    if (tipAvailable(week) && button(362, 238, 46, 14, S.help.tip, { align: 'center', color: C.gold, disabled: tutorialActive() || isClosed(week) })) askTip();
    if (week.settings.suspects && button(402, 116, 72, 14, S.help.suspects, { align: 'center', color: G.showSuspects ? C.gold : C.text, disabled: tutorialActive() })) G.showSuspects = !G.showSuspects;
    if (G.showSuspects && week.settings.suspects && !G.menu) drawSuspects(job);
    if (button(412, 238, 62, 14, S.bench.back, { align: 'center', disabled: !allowed('back') })) {
        G.panel = null;
        G.menu = null;
        G.tool = 'hand';
        advance('back');
    }

    if (G.panel === 'bench' && !G.mini) {
        if (G.menu) drawMenu();
        else if (G.showSuspects && week.settings.suspects) {
            if (clickedIn(14, 24, 230, 166)) G.showSuspects = false;
        } else clickParts();
    }
    swallowClick();
}
