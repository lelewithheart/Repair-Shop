// Shared game state and the flow through a week: morning, customers, evening.
import { S, personaText } from './data/strings.en.js';
import { FAULTS } from './sim/faults.js';
import { createWeek, beginDay, dueCustomer, dropImpatient, acceptJob, declineJob, settle, endDay, noMoreCustomers, isClosed } from './sim/week.js';
import { settingsFor, CUSTOM_DEFAULT } from './sim/difficulty.js';
import { play } from './audio.js';
import { startTutorial, showTip, advance, T } from './tutorial.js';

const SAVE_KEY = 'repairshop_week4';
const PROFILE_KEY = 'repairshop_profile';

export const SPOTS = {
    door: { x: 30, y: 150 },
    front: { x: 118, y: 238 },
    counter: { x: 118, y: 186 },
    bench: { x: 285, y: 158 },
    shelf: { x: 415, y: 158 },
};

export const G = {
    scene: 'title',
    week: null,
    summary: null,
    phase: 'idle',
    panel: null,
    overlay: null,
    overlayTime: 0,
    mini: null,
    menu: null,
    tool: 'hand',
    tip: null,
    bookPage: 0,
    reaction: '',
    toast: null,
    player: { x: SPOTS.counter.x, y: SPOTS.counter.y, target: null, onArrive: null, step: 0, back: false },
    customer: null,
    seed: Date.now() | 0,
    custom: { ...CUSTOM_DEFAULT },
    profile: { seen: [], solved: [], tutorialDone: false },
};

export const groupOf = (job) => job.lie ?? FAULTS[job.faults[0]].group;

export const hasSave = () => {
    try {
        return Boolean(localStorage.getItem(SAVE_KEY));
    } catch (error) {
        return false;
    }
};

function save() {
    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(G.week));
    } catch (error) {
        // Playing without a save is fine.
    }
}

function clearSave() {
    try {
        localStorage.removeItem(SAVE_KEY);
    } catch (error) {
        // Nothing to clear.
    }
}

// What the player has learned survives from week to week: handbook entries, known faults, the tutorial.
export function loadProfile() {
    try {
        const stored = JSON.parse(localStorage.getItem(PROFILE_KEY) ?? 'null');
        if (stored) {
            G.profile = { seen: stored.seen ?? [], solved: stored.solved ?? [], tutorialDone: Boolean(stored.tutorialDone) };
            if (stored.custom) G.custom = { ...CUSTOM_DEFAULT, ...stored.custom };
        }
    } catch (error) {
        // A fresh profile is fine.
    }
}

export function saveProfile() {
    const week = G.week;
    if (week) {
        G.profile.seen = [...new Set([...G.profile.seen, ...week.seen])];
        G.profile.solved = [...new Set([...G.profile.solved, ...week.solved])];
        G.profile.tutorialDone = G.profile.tutorialDone || week.tutorialDone;
    }
    try {
        localStorage.setItem(PROFILE_KEY, JSON.stringify({ ...G.profile, custom: G.custom }));
    } catch (error) {
        // Not saved, the game still works.
    }
}

export function showToast(message, color) {
    G.toast = { message, color, left: 2.8 };
}

// Picks from a list without saying the same thing twice in a row.
export function varied(list) {
    G.week.textCounter += 1;
    return list[(G.week.textCounter * 7 + G.week.dayNo) % list.length];
}

export function walkTo(actor, spot, onArrive) {
    actor.target = spot;
    actor.onArrive = onArrive ?? null;
}

export function updateWalker(actor, dt, speed) {
    if (!actor.target) return;
    const dx = actor.target.x - actor.x;
    const dy = actor.target.y - actor.y;
    const distance = Math.hypot(dx, dy);
    const stride = speed * dt;
    actor.step += dt;
    if (distance <= stride) {
        actor.x = actor.target.x;
        actor.y = actor.target.y;
        actor.target = null;
        const done = actor.onArrive;
        actor.onArrive = null;
        done?.();
        return;
    }
    actor.x += (dx / distance) * stride;
    actor.y += (dy / distance) * stride;
}

// Back to the title screen. A saved week can be continued from its last morning.
export function goToMainMenu() {
    saveProfile();
    T.step = -1;
    Object.assign(G, { scene: 'title', paused: false, leaveAsked: false, panel: null, menu: null, mini: null, overlay: null, customer: null, tip: null, phase: 'idle', week: null });
}

export function chooseDifficulty() {
    G.scene = 'difficulty';
    G.panel = null;
}

export function newWeek(difficulty = 'normal') {
    clearSave();
    G.seed = (G.seed + 1) | 0;
    G.week = createWeek(G.seed, settingsFor(difficulty, G.custom));
    G.week.seen = [...G.profile.seen];
    G.week.solved = [...G.profile.solved];
    G.week.tutorialDone = G.profile.tutorialDone;
    beginDay(G.week);
    if (!G.week.tutorialDone) startTutorial();
    saveProfile();
    openShop();
}

export function resumeWeek() {
    try {
        G.week = JSON.parse(localStorage.getItem(SAVE_KEY));
        if (!G.week.settings) throw new Error('old save');
        G.week.job = G.week.rack[0] ?? null;
        G.scene = 'morning';
        showTip('day2');
    } catch (error) {
        chooseDifficulty();
    }
}

export function openShop() {
    G.scene = 'shop';
    G.panel = null;
    G.overlay = null;
    G.menu = null;
    G.customer = null;
    G.phase = 'idle';
    G.player.x = SPOTS.counter.x;
    G.player.y = SPOTS.counter.y;
    G.player.back = false;
    G.player.target = null;
    if (G.week.settings.doubles && G.week.dayNo >= 2) showTip('double');
}

// Called on the shop floor: brings in whoever is waiting.
export function pollCustomers() {
    const week = G.week;
    if (G.customer || G.panel || G.overlay || G.tip || G.player.target) return;
    const gone = dropImpatient(week);
    if (gone.length) showToast(`${personaText(gone[0].persona).name} gave up and left.`, '#ff7a6b');
    if (isClosed(week)) return;
    const job = dueCustomer(week);
    if (!job) return;
    G.phase = 'arriving';
    G.customer = { job, x: SPOTS.door.x, y: SPOTS.door.y, target: null, onArrive: null, step: 0 };
    play('door');
    walkTo(G.customer, SPOTS.front, () => {
        G.phase = 'intake';
        if (job.warranty) showTip('warranty');
    });
}

export function closeShop() {
    G.summary = endDay(G.week);
    saveProfile();
    G.scene = 'dayend';
    G.panel = null;
}

export const canClose = (week) => noMoreCustomers(week);

export function nextDay() {
    if (G.week.finished) {
        clearSave();
        G.scene = 'weekend';
        return;
    }
    beginDay(G.week);
    save();
    G.scene = 'morning';
    showTip('day2');
}

export function takeJob() {
    acceptJob(G.week);
    advance('accept');
    G.phase = 'idle';
    leaveCustomer();
    if (G.week.tutorialDone) showTip('rack');
}

function leaveCustomer() {
    const customer = G.customer;
    if (!customer) return;
    walkTo(customer, SPOTS.door, () => { G.customer = null; G.phase = 'idle'; });
}

function react(entry) {
    let text = varied(S.reactions[entry.outcome]);
    if (entry.late && entry.fixed) text = `${text} ${varied(S.reactions.late)}`;
    G.reaction = text;
    G.phase = 'reaction';
    G.panel = null;
    const happy = ['fair', 'free', 'pad', 'invent', 'advised', 'warranty_ok'].includes(entry.outcome);
    if (entry.paid > 0) {
        play('cash');
        showToast(`+€${entry.paid}`, '#86d67a');
    } else if (!happy) {
        play('bad');
    }
}

export function refuseJob() {
    react(declineJob(G.week));
}

// Hand-back happens with the customer collecting their machine at the counter.
export function billCustomer(choice) {
    advance(`bill:${choice}`);
    const job = G.week.job;
    G.customer = { job, x: SPOTS.front.x, y: SPOTS.front.y, target: null, onArrive: null, step: 0 };
    react(settle(G.week, choice));
}

export function leaveShop() {
    G.phase = 'leaving';
    leaveCustomer();
}
