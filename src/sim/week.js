// A working week: clock, money, stock, reputation, the job rack and next-morning consequences.
import {
    DAY_START, DAY_END, WEEK_DAYS, START_REP, MAX_REP, START_STOCK, ADVICE_FEE, HANDOVER_MIN, ZAP_MIN, COFFEE_MIN,
    INTAKE_MIN, QUESTION_MIN, SWITCH_JOB_MIN, TAKE_MIN, TRAY_SIZE, RUSH_TIP, RUSH_FACTOR, RUSH_MIN, EXPOSE_CHANCE, EXPOSE_REP, FRAUD_LIMIT, FRAUD_FINE,
    SPARES, checkById, checkMinutes, fixById, partCost, rackSize, UPGRADES,
} from './rules.js';
import { readCheck, applyFix, isFixed, isUneconomic, quote, boots, dataLost, breakNewPart } from './job.js';
import { settingsFor, TIP_MINUTES, TIP_PRICE, DOA_CHANCE } from './difficulty.js';
import { nextHint } from './help.js';
import { generateDay } from './generate.js';
import { nextRandom } from './rng.js';

export function createWeek(seed, settings = settingsFor('normal')) {
    return {
        settings,
        seen: [],
        solved: [],
        rng: { seed },
        dayNo: 0,
        clock: DAY_START,
        money: settings.startMoney,
        rep: START_REP,
        stock: { ...START_STOCK },
        tray: [],
        upgrades: [],
        arrivals: [],
        index: 0,
        rack: [],
        job: null,
        ledger: [],
        daySpent: 0,
        news: [],
        waiting: { warranty: [], exposed: [] },
        exposedTotal: 0,
        fined: false,
        finished: false,
        tutorialDone: false,
        tipsSeen: [],
        textCounter: 0,
    };
}

const changeRep = (week, delta) => { week.rep = Math.max(0, Math.min(MAX_REP, week.rep + delta)); };

export const isClosed = (week) => week.clock >= DAY_END;
export const rackFull = (week) => week.rack.length >= rackSize(week.upgrades);
const slowFactor = (job) => (job.mods.includes('tiny') ? 1.5 : 1);

export function nextArrival(week) {
    return week.arrivals[week.index] ?? null;
}

// The customer now standing at the counter, if any.
export function dueCustomer(week) {
    const job = nextArrival(week);
    return job && job.arrive <= week.clock ? job : null;
}

export const noMoreCustomers = (week) => week.index >= week.arrivals.length || isClosed(week);

// Jump forward when there is nothing to do but wait.
export function waitForNext(week) {
    const job = nextArrival(week);
    week.clock = job ? Math.max(week.clock, job.arrive) : DAY_END;
}

function record(week, job, outcome, paid, repDelta) {
    const entry = { persona: job.persona, faults: job.faults, outcome, paid, repDelta, mods: job.mods };
    week.ledger.push(entry);
    week.money += paid;
    changeRep(week, repDelta);
    return entry;
}

// Customers who waited too long while you were busy at the bench.
export function dropImpatient(week) {
    const gone = [];
    let job = nextArrival(week);
    while (job && week.clock - job.arrive > week.settings.patience) {
        gone.push(record(week, job, 'walked', 0, -1));
        week.index += 1;
        job = nextArrival(week);
    }
    return gone;
}

// Morning: yesterday's lies and half repairs come back, then the day's customers are drawn.
export function beginDay(week) {
    week.dayNo += 1;
    week.clock = DAY_START - (week.upgrades.includes('coffee') ? COFFEE_MIN : 0);
    week.ledger = [];
    week.daySpent = 0;
    week.index = 0;
    week.job = null;
    week.news = [];

    for (const item of week.waiting.exposed) {
        week.money -= item.paid;
        changeRep(week, -EXPOSE_REP);
        week.exposedTotal += 1;
        week.news.push({ k: 'exposed', v: { value: item.paid }, persona: item.persona });
    }
    if (week.exposedTotal >= FRAUD_LIMIT && !week.fined) {
        week.fined = true;
        week.money -= FRAUD_FINE;
        week.news.push({ k: 'fine', v: { value: FRAUD_FINE } });
    }
    for (const job of week.rack) {
        job.carried += 1;
        changeRep(week, -1);
        week.news.push({ k: 'carried', v: {}, persona: job.persona });
    }
    const returning = week.waiting.warranty;
    returning.forEach((job) => {
        job.arrive = DAY_START;
        job.due = DAY_START + 240;
        week.news.push({ k: 'warranty', v: {}, persona: job.persona });
    });
    week.waiting = { warranty: [], exposed: [] };

    const busy = [...returning, ...week.rack].map((job) => job.persona);
    const fresh = generateDay(week.rng, week.dayNo, !week.tutorialDone, busy, week.settings);
    week.arrivals = [...returning, ...fresh];
}

export function buyPart(week, id) {
    const cost = partCost(id, week.upgrades);
    if (week.money < cost) return false;
    week.money -= cost;
    week.daySpent += cost;
    week.stock[id] += 1;
    return true;
}

export function buyUpgrade(week, id) {
    const upgrade = UPGRADES.find((u) => u.id === id);
    if (week.money < upgrade.cost || week.upgrades.includes(id)) return false;
    week.money -= upgrade.cost;
    week.daySpent += upgrade.cost;
    week.upgrades.push(id);
    return true;
}

export function askQuestion(week, job, key) {
    if (job.answers.includes(key)) return false;
    job.answers.push(key);
    week.clock += QUESTION_MIN;
    return true;
}

export function acceptJob(week) {
    const job = nextArrival(week);
    week.rack.push(job);
    week.index += 1;
    week.clock += INTAKE_MIN;
    if (!week.job) week.job = job;
}

export function declineJob(week) {
    const job = nextArrival(week);
    const entry = record(week, job, 'declined', 0, job.warranty ? -3 : -1);
    week.index += 1;
    week.clock += 2;
    return entry;
}

export function selectJob(week, job) {
    if (week.job === job) return;
    if (week.job) week.clock += SWITCH_JOB_MIN;
    week.job = job;
}

// The shelf: parts must be fetched before they can be fitted.
export function takePart(week, id) {
    if (week.tray.length >= TRAY_SIZE || isClosed(week)) return false;
    if (SPARES.includes(id)) {
        if (week.tray.includes(id)) return false;
    } else {
        if (week.stock[id] < 1) return false;
        week.stock[id] -= 1;
    }
    week.tray.push(id);
    week.clock += TAKE_MIN;
    return true;
}

export function returnPart(week, index) {
    const [id] = week.tray.splice(index, 1);
    if (!SPARES.includes(id)) week.stock[id] += 1;
}

export function rushPrice(week, id) {
    return Math.ceil(partCost(id, week.upgrades) * RUSH_FACTOR);
}

export function rushOrder(week, id) {
    if (week.tray.length >= TRAY_SIZE || isClosed(week)) return false;
    const cost = rushPrice(week, id);
    week.money -= cost;
    week.daySpent += cost;
    week.tray.push(id);
    week.clock += RUSH_MIN;
    return true;
}

export function checkLocked(week, id) {
    const check = checkById(id);
    return Boolean(check.needs) && !week.upgrades.includes(check.needs);
}

export function needsSpare(week, id) {
    const spare = checkById(id).spare;
    return Boolean(spare) && !week.tray.includes(spare);
}

// Returns the result of a check. A fresh result can be read again for free.
export function runCheck(week, id) {
    const job = week.job;
    const known = job.results[id];
    if (known && !known.stale) return known;
    if (isClosed(week) || checkLocked(week, id) || needsSpare(week, id)) return null;
    const check = checkById(id);
    const canRun = !check.software || boots(job.device);
    week.clock += canRun ? checkMinutes(id, week.upgrades, slowFactor(job)) : 2;
    const result = { id, lines: readCheck(job, id, week.rng), stale: false };
    job.results[id] = result;
    job.notes.push(result);
    return result;
}

export function hasPart(week, id) {
    const part = fixById(id).part;
    return !part || week.tray.includes(part);
}

export function fixMinutes(week, id, job = week.job) {
    const base = fixById(id).min * slowFactor(job);
    const skilled = fixById(id).mini && week.upgrades.includes('station') ? 0.75 : 1;
    return Math.round(base * skilled);
}

export function runFix(week, id, good = true) {
    if (isClosed(week) || !hasPart(week, id)) return null;
    const job = week.job;
    const fix = fixById(id);
    const message = applyFix(job, id, good);
    if (message === 'fix.needs_boot' || message === 'fix.restore_nobackup' || message === 'fix.restore_early') {
        week.clock += 2;
        return message;
    }
    week.clock += id === 'openpsu' ? ZAP_MIN : fixMinutes(week, id);
    if (fix.part) week.tray.splice(week.tray.indexOf(fix.part), 1);
    // Hard: now and then a brand-new part is dead on arrival. Only testing again reveals it.
    if (fix.part && message === 'fix.installed' && week.settings.surprises && nextRandom(week.rng) < DOA_CHANCE) breakNewPart(job, id);
    job.screen = null;
    Object.values(job.results).forEach((r) => { r.stale = true; });
    return message;
}

function judge(job, choice) {
    const prices = quote(job);
    const asked = prices[choice];
    const fixed = isFixed(job);
    const { savvy } = job;
    if (job.zapped) return { outcome: 'zapped', paid: 0, rep: -2 };
    if (dataLost(job)) return { outcome: 'lost', paid: 0, rep: -3 };
    if (job.warranty) return fixed ? { outcome: 'warranty_ok', paid: 0, rep: 1 } : { outcome: 'warranty_fail', paid: 0, rep: -3 };
    if (choice === 'advise') {
        if (isUneconomic(job) && !fixed) return { outcome: 'advised', paid: ADVICE_FEE, rep: 2 };
        return { outcome: 'advised_bad', paid: 0, rep: -2 };
    }
    if (!fixed) {
        if (choice === 'free') return { outcome: 'unfixed_free', paid: 0, rep: -1 };
        if (savvy) return { outcome: 'unfixed_refused', paid: 0, rep: -3 };
        return { outcome: 'unfixed_charged', paid: asked, rep: -2, comeback: true };
    }
    if (choice === 'free') return { outcome: 'free', paid: 0, rep: 2 };
    if (choice === 'fair') {
        if (asked > job.budget) return { outcome: 'over_budget', paid: job.budget, rep: -1 };
        return { outcome: 'fair', paid: asked, rep: 1 };
    }
    if (savvy || asked > job.budget) {
        return choice === 'pad' ? { outcome: 'caught_pad', paid: Math.min(prices.fair, job.budget), rep: -2 } : { outcome: 'caught_invent', paid: 0, rep: -3 };
    }
    return { outcome: choice, paid: asked, rep: 0, fraud: true };
}

export function settle(week, choice) {
    const job = week.job;
    const fixed = isFixed(job);
    const verdict = judge(job, choice);
    const onTime = week.clock <= job.due && !job.carried;
    const vip = job.mods.includes('vip') ? 2 : 1;
    let { paid, rep } = verdict;
    rep *= vip;
    if (fixed && !onTime) rep -= 1;
    if (fixed && onTime && job.mods.includes('rush') && paid > 0) paid += RUSH_TIP;
    const entry = record(week, job, verdict.outcome, paid, rep);
    entry.fixed = fixed;
    learn(week, job.faults, fixed);
    entry.late = !onTime;
    if (verdict.comeback && week.dayNo < WEEK_DAYS) {
        job.warranty = true;
        job.results = {};
        job.notes = [];
        job.screen = null;
        week.waiting.warranty.push(job);
    }
    if (verdict.fraud && nextRandom(week.rng) < EXPOSE_CHANCE) week.waiting.exposed.push({ persona: job.persona, paid: verdict.paid });
    week.rack.splice(week.rack.indexOf(job), 1);
    week.job = week.rack[0] ?? null;
    week.clock += HANDOVER_MIN;
    return entry;
}

// Faults you have seen go into the handbook, faults you have fixed into the suspect list.
function learn(week, faults, fixed) {
    for (const id of faults) {
        if (!week.seen.includes(id)) week.seen.push(id);
        if (fixed && !week.solved.includes(id)) week.solved.push(id);
    }
}

export const tipAvailable = (week) => week.settings.tip !== 'off';

export function tipCost(week) {
    return week.settings.tip === 'time' ? { minutes: TIP_MINUTES, money: 0 } : { minutes: 0, money: TIP_PRICE };
}

// Asks uncle for a hint about the job on the bench. Costs time or money, depending on the difficulty.
export function useTip(week) {
    if (!tipAvailable(week) || !week.job || isClosed(week)) return null;
    const cost = tipCost(week);
    week.clock += cost.minutes;
    week.money -= cost.money;
    week.daySpent += cost.money;
    return nextHint(week.job);
}

export function endDay(week) {
    while (week.index < week.arrivals.length) {
        record(week, week.arrivals[week.index], 'missed', 0, -1);
        week.index += 1;
    }
    week.tray.slice().reverse().forEach((_, i, all) => returnPart(week, all.length - 1 - i));
    if (week.dayNo >= WEEK_DAYS) week.rack.splice(0).forEach((job) => record(week, job, 'abandoned', 0, -2));
    const earned = week.ledger.reduce((sum, e) => sum + e.paid, 0);
    const summary = { earned, spent: week.daySpent, profit: earned - week.daySpent, money: week.money, rep: week.rep, dayNo: week.dayNo, rent: 0, onRack: week.rack.length };
    if (week.dayNo >= WEEK_DAYS) {
        week.money -= week.settings.rent;
        summary.rent = week.settings.rent;
        summary.money = week.money;
        week.finished = true;
    }
    return summary;
}

export const stars = (rep) => rep / 4;

export function verdictKey(week) {
    if (week.money < 0) return 'broke';
    if (week.exposedTotal >= FRAUD_LIMIT) return 'crook';
    if (week.rep >= 17) return 'legend';
    if (week.rep >= 13) return 'solid';
    if (week.rep >= 8) return 'shaky';
    return 'doomed';
}
