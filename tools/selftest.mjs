// Logic test for the simulation. Works in Node (`node tools/selftest.mjs`) and in tools/selftest.html.
import { S, complaintOf, answerOf } from '../src/data/strings.en.js';
import { PERSONAS } from '../src/data/personas.js';
import { CHECKS, FIXES, PARTS, UPGRADES, SPARES, FRAUD_FINE, DAY_END, DAY_START, fixById, checkById, RAILS, PASTE_SPEED, PASTE_MIN, PASTE_MAX, PASTE_LIMIT, pasteVerdict } from '../src/sim/rules.js';
import { FAULTS, FAULT_IDS } from '../src/sim/faults.js';
import { createJob, readCheck, isFixed, quote, fullPrice, powerState, dataLost } from '../src/sim/job.js';
import { generateDay } from '../src/sim/generate.js';
import { PRESETS, CUSTOM_DEFAULT, settingsFor, TIP_MINUTES, TIP_PRICE } from '../src/sim/difficulty.js';
import { nextHint, suspects, measureState, faultActive } from '../src/sim/help.js';
import { createWeek, beginDay, acceptJob, runCheck, runFix, settle, endDay, takePart, rushOrder, buyPart, buyUpgrade, nextArrival, dueCustomer, dropImpatient, selectJob, waitForNext, isClosed, rackFull, returnPart, useTip } from '../src/sim/week.js';

const failures = [];
let checks = 0;
let balance = '';
function check(condition, message) {
    checks += 1;
    if (!condition) failures.push(message);
}

const job = (faults, extra = {}) => createJob({ persona: 'novak', faults, spec: { hasGpu: true, psuWatts: faults.includes('psuWeak') ? 450 : 650, gpuWatts: faults.includes('psuWeak') ? 650 : 300, ramSticks: 2, year: 2020 }, text: { greet: 1, symptom: 1, quirk: 1, since: 1, change: 1, data: 1 }, ...extra });

function benchWeek(faults, extra) {
    const week = createWeek(5);
    week.upgrades = UPGRADES.map((u) => u.id);
    week.dayNo = 1;
    week.tutorialDone = true;
    week.stock = Object.fromEntries(PARTS.map((p) => [p.id, 9]));
    week.arrivals = [job(faults, extra)];
    acceptJob(week);
    return week;
}

// Fetches what a step needs from the shelf, like a player would.
function play(week, step) {
    if (step.startsWith('fix:')) {
        const id = step.slice(4);
        const { part } = fixById(id);
        if (part && !week.tray.includes(part)) {
            while (week.tray.length >= 3) returnPart(week, 0);
            if (week.stock[part] > 0) takePart(week, part);
            else rushOrder(week, part);
        }
        return runFix(week, id);
    }
    const { spare } = checkById(step);
    if (spare && !week.tray.includes(spare)) {
        while (week.tray.length >= 3) returnPart(week, 0);
        takePart(week, spare);
    }
    return runCheck(week, step);
}

const signature = (j, id) => {
    const copy = JSON.parse(JSON.stringify(j));
    return readCheck(copy, id, { seed: 7 }).map((l) => `${l.k}:${l.band}`).filter((s) => !s.endsWith(':note')).join('|');
};

function testGroupsLookAlike() {
    const groups = {};
    for (const id of FAULT_IDS) (groups[FAULTS[id].group] ??= []).push(id);
    for (const [name, ids] of Object.entries(groups)) {
        check(ids.length >= 2 || name === 'x', `group ${name} must hold at least two faults`);
        const seen = new Set(ids.map((id) => JSON.stringify(powerState(job([id]).device))));
        const load = name === 'load';
        check(seen.size === 1 || load, `group ${name} must look the same on POWER`);
    }
}

function testFaultsCanBeToldApart() {
    for (let i = 0; i < FAULT_IDS.length; i++) {
        for (let k = i + 1; k < FAULT_IDS.length; k++) {
            const a = job([FAULT_IDS[i]]);
            const b = job([FAULT_IDS[k]]);
            check(CHECKS.some((c) => signature(a, c.id) !== signature(b, c.id)), `${FAULT_IDS[i]} and ${FAULT_IDS[k]} look identical`);
        }
    }
}

function testEveryFaultIsSolvable() {
    for (const id of FAULT_IDS) {
        const week = benchWeek([id]);
        check(!isFixed(week.job), `${id} starts fixed`);
        FAULTS[id].solve.forEach((step) => play(week, step));
        check(isFixed(week.job), `${id} route does not fix it`);
        const entry = settle(week, 'fair');
        check(entry.outcome === 'fair' && entry.paid > 0, `${id}: honest ending gives ${entry.outcome}`);
    }
}

function testHiddenFaults() {
    const week = benchWeek(['ramLoose', 'pasteDry']);
    check(runCheck(week, 'stress').lines[0].k === 'soft.noboot', 'loose RAM must hide the overheating');
    runFix(week, 'reseat');
    check(runCheck(week, 'power').lines[0].k === 'power.desktop', 'machine must boot after reseating');
    check(!isFixed(week.job), 'second fault must remain');
    check(runCheck(week, 'stress').lines[0].band === 'hot', 'stress must reveal the second fault');
    check(settle(week, 'fair').outcome === 'unfixed_charged', 'a half repair counts as unfixed');
    check(week.waiting.warranty.length === 1, 'a charged half repair must come back');
}

function testDiagnosisSeparates() {
    for (let seed = 0; seed < 200; seed++) {
        const weak = readCheck(job(['psuWeak']), 'stress', { seed });
        const hot = readCheck(job(['fanDead']), 'stress', { seed });
        const bad = readCheck(job(['ramBad']), 'stress', { seed });
        check(Number(weak[0].v.volts) < 11.4 && weak[0].v.temp < 95, 'weak PSU: low volts, normal heat');
        check(Number(hot[0].v.volts) >= 11.4 && hot[0].v.temp > 95, 'cooling fault: high heat, normal volts');
        check(Number(bad[0].v.volts) >= 11.4 && bad[0].v.temp < 95 && bad[1].k === 'stress.crash', 'bad RAM: normal values, crash');
    }
    for (const [id, rail] of Object.entries(RAILS)) {
        for (let seed = 0; seed < 100; seed++) {
            const value = Number(readCheck(job(['psuWeak']), id, { seed })[0].v.value);
            check(value >= rail.min && value <= rail.max, `idle ${rail.name} ${value} out of tolerance`);
        }
    }
    check(readCheck(job(['psuDead']), 'meter_5', { seed: 1 })[0].band === 'zero', 'dead PSU measures zero');
    check(readCheck(job(['frontPanel']), 'meter_5', { seed: 1 })[0].band === 'ok', 'front panel fault keeps standby');
    check(readCheck(job(['ramDead']), 'tryram', { seed: 1 })[0].band === 'changed', 'test RAM must prove dead RAM');
    check(readCheck(job(['boardCaps']), 'tryram', { seed: 1 })[0].band === 'same', 'test RAM must not change a board fault');
    check(readCheck(job(['gpuDead']), 'trygpu', { seed: 1 })[0].band === 'changed', 'test GPU must prove a dead GPU');
}

function testShelfAndProcedures() {
    const noPart = benchWeek(['psuDead']);
    check(runFix(noPart, 'newpsu') === null, 'a part must be fetched first');
    const stockBefore = noPart.stock.psu;
    takePart(noPart, 'psu');
    check(noPart.stock.psu === stockBefore - 1 && noPart.tray.includes('psu'), 'taking moves the part to the tray');
    returnPart(noPart, 0);
    check(noPart.stock.psu === stockBefore, 'returning puts it back');

    const empty = benchWeek(['ramBad']);
    empty.stock.ram = 0;
    check(!takePart(empty, 'ram'), 'cannot take what is not there');
    const money = empty.money;
    const before = empty.clock;
    rushOrder(empty, 'ram');
    check(empty.money < money && empty.clock >= before + 45 && empty.tray.includes('ram'), 'rush order costs money and time');

    const spare = benchWeek(['ramDead']);
    check(runCheck(spare, 'tryram') === null, 'test part must be on the tray');
    takePart(spare, 'test_ram');
    check(runCheck(spare, 'tryram') !== null, 'test part enables the check');
    check(spare.tray.includes('test_ram'), 'test parts are not used up');

    const noBackup = benchWeek(['ssdFailing']);
    play(noBackup, 'fix:newssd');
    check(dataLost(noBackup.job), 'swapping without backup loses the data');
    check(play(noBackup, 'fix:restore') === 'fix.restore_nobackup', 'nothing to restore');
    check(settle(noBackup, 'fair').outcome === 'lost', 'lost data decides the outcome');

    const forgot = benchWeek(['ssdFailing']);
    play(forgot, 'fix:clone');
    play(forgot, 'fix:newssd');
    check(!isFixed(forgot.job), 'a restored step is still missing');
    play(forgot, 'fix:restore');
    check(isFixed(forgot.job), 'backup, swap, restore fixes it');

    const root = benchWeek(['rootkit']);
    check(play(root, 'fix:clean') === 'fix.clean_rootkit', 'the cleaner cannot remove a rootkit');
    check(!isFixed(root.job), 'rootkit must survive the cleaner');
    const scan = runCheck(root, 'scan');
    check(scan.lines.some((l) => l.k === 'scan.rootkit_todo'), 'the scan must say what to do');
    const ad = benchWeek(['malware']);
    check(runCheck(ad, 'scan').lines.some((l) => l.k === 'scan.adware_todo'), 'adware scan must say what to do');

    const solder = benchWeek(['boardCaps']);
    takePart(solder, 'caps');
    runFix(solder, 'recap', false);
    check(solder.job.device.board === 'burnt' && !isFixed(solder.job), 'a failed joint ruins the board');
    play(solder, 'fix:newboard');
    check(isFixed(solder.job), 'a new board still saves it');

    const paste = benchWeek(['pasteDry']);
    takePart(paste, 'paste');
    runFix(paste, 'repaste', false);
    check(!isFixed(paste.job), 'a bad paste job does not fix it');
}

function testPasteWindow() {
    check((PASTE_MAX - PASTE_MIN) / PASTE_SPEED >= 0.7, 'paste needs a fair timing window');
    check(pasteVerdict(0) === 'low' && pasteVerdict((PASTE_MIN + PASTE_MAX) / 2) === 'ok' && pasteVerdict(PASTE_LIMIT) === 'high', 'paste verdicts');
}

function testMoneyAndHonesty() {
    const wrong = benchWeek(['pasteDry']);
    play(wrong, 'fix:newram');
    play(wrong, 'fix:repaste');
    check(quote(wrong.job).fair < 90, 'a wrong part must not raise the fair price');

    const greedy = benchWeek(['pasteDry'], { savvy: true });
    FAULTS.pasteDry.solve.forEach((s) => play(greedy, s));
    check(settle(greedy, 'pad').outcome === 'caught_pad', 'savvy customers catch padding');

    const tight = benchWeek(['ramBad'], { budget: 60 });
    FAULTS.ramBad.solve.forEach((s) => play(tight, s));
    check(settle(tight, 'fair').outcome === 'over_budget', 'a bill above budget upsets the customer');

    const cheap = benchWeek(['gpuDead'], { budget: 150 });
    check(settle(cheap, 'advise').outcome === 'advised', 'advising is right when repair exceeds the budget');

    const fresh = benchWeek(['ramLoose'], { due: DAY_START + 1 });
    fresh.job.mods = [];
    fresh.clock = DAY_START + 200;
    FAULTS.ramLoose.solve.forEach((s) => play(fresh, s));
    check(settle(fresh, 'fair').late, 'late hand-back must be noticed');

    const hidden = createWeek(1);
    hidden.waiting.exposed = [{ persona: 'otto', paid: 165 }, { persona: 'mia', paid: 100 }];
    hidden.tutorialDone = true;
    const before = hidden.money;
    beginDay(hidden);
    check(hidden.money === before - 265 - FRAUD_FINE, 'exposed fraud must refund and fine');
    check(hidden.news.length === 3, 'exposed fraud must appear in the news');
}

function testGeneration() {
    const seen = new Set();
    const combos = new Set();
    for (let seed = 0; seed < 300; seed++) {
        for (let day = 1; day <= 5; day++) {
            const jobs = generateDay({ seed: seed * 31 + day }, day, false);
            check(new Set(jobs.map((j) => j.persona)).size === jobs.length, 'no customer twice on one day');
            let last = 0;
            for (const j of jobs) {
                seen.add(j.faults[0]);
                combos.add(`${j.persona}|${[...j.faults].sort().join('+')}|${[...j.mods].sort().join('+')}|${j.spec.year}`);
                check(j.arrive >= last, 'arrivals in order');
                last = j.arrive;
                check(j.faults.length <= 3, 'at most three faults');
                if (day < 2) check(j.faults.length <= 2, 'gentle on Monday');
                check(new Set(j.faults.map((f) => FAULTS[f].slot)).size === j.faults.length, `shared slot: ${j.faults}`);
                check(j.faults.every((f) => !FAULTS[f].gpu) || j.spec.hasGpu, 'GPU fault needs a GPU');
                check(j.due > j.arrive, 'due after arrival');
                check(complaintOf(j, FAULTS[j.faults[0]].group).length <= 170, `complaint too long: ${complaintOf(j, FAULTS[j.faults[0]].group)}`);
                ['since', 'change', 'data'].forEach((key) => check(answerOf(j, key)?.length <= 88, `answer too long ${j.faults[0]} ${key}`));
            }
        }
    }
    check(seen.size === FAULT_IDS.length, 'every fault must turn up');
    check(combos.size > 4000, `jobs must vary, got ${combos.size}`);
    const first = generateDay({ seed: 9 }, 1, true)[0];
    check(first.tutorial && first.faults[0] === 'ramLoose' && first.persona === 'novak', 'tutorial job comes first');
}

// A bot that either knows the answer or wastes `extra` checks per job. It tests again after
// repairs, so a dead-on-arrival part on Hard gets a second go.
function botDay(week, extra) {
    const rng = { seed: week.dayNo * 13 + 7 };
    let guard = 0;
    while (guard++ < 200) {
        dropImpatient(week);
        const waiting = dueCustomer(week);
        if (waiting && !rackFull(week) && !isClosed(week)) {
            acceptJob(week);
            continue;
        }
        const j = week.rack[0];
        if (j && !isClosed(week)) {
            selectJob(week, j);
            for (let i = 0; i < extra; i++) play(week, ['inspect_board', 'rear', 'inspect_cooler', 'stress'][(rng.seed + i) % 4]);
            for (let round = 0; round < 2 && !isFixed(j) && !isClosed(week); round++) {
                const active = j.faults.filter((f) => faultActive(j, f));
                const steps = active.sort((a, b) => (FAULTS[a].hidden ? 1 : 0) - (FAULTS[b].hidden ? 1 : 0)).flatMap((f) => FAULTS[f].solve);
                for (const s of steps) {
                    if (round === 0 && s.startsWith('fix:') && j.done.includes(s.slice(4))) continue;
                    if (isClosed(week)) break;
                    play(week, s);
                }
            }
            settle(week, isFixed(j) ? 'fair' : 'free');
            continue;
        }
        if (nextArrivalLeft(week)) {
            waitForNext(week);
            continue;
        }
        break;
    }
    week.closeAt = week.clock;
    return endDay(week);
}

const nextArrivalLeft = (week) => Boolean(nextArrival(week)) && !isClosed(week);

function botWeek(seed, extra, difficulty) {
    const week = createWeek(seed, settingsFor(difficulty));
    week.tutorialDone = true;
    for (let day = 0; day < 5; day++) {
        beginDay(week);
        for (const part of PARTS) while (week.stock[part.id] < 1 && part.cost < 100 && week.money > 150) buyPart(week, part.id);
        botDay(week, extra);
    }
    return { week };
}

function testWeeks() {
    const rounds = 40;
    const wins = {};
    for (const difficulty of ['easy', 'normal', 'hard']) {
        let perfect = 0;
        let sloppy = 0;
        for (let seed = 1; seed <= rounds; seed++) {
            const good = botWeek(seed * 97, 0, difficulty);
            check(good.week.finished, 'week ends after five days');
            if (good.week.money >= 0) perfect += 1;
            if (botWeek(seed * 97, 3, difficulty).week.money >= 0) sloppy += 1;
        }
        wins[difficulty] = { perfect, sloppy };
    }
    balance = Object.entries(wins).map(([d, w]) => `${d} ${w.perfect}/${rounds} perfect, ${w.sloppy}/${rounds} sloppy`).join(' | ');
    check(wins.easy.sloppy >= rounds * 0.7, `Easy: a sloppy player should usually make it (${balance})`);
    check(wins.normal.perfect >= rounds * 0.7, `Normal: a perfect player should usually make it (${balance})`);
    check(wins.normal.sloppy < wins.normal.perfect, 'Normal: wasting time must cost money');
    check(wins.hard.perfect >= rounds * 0.2 && wins.hard.perfect <= rounds * 0.85, `Hard: a perfect player should only just make it (${balance})`);
    check(wins.hard.sloppy < wins.hard.perfect, 'Hard: wasting time must cost money');
}

function testDifficultyRules() {
    const easy = createWeek(4, settingsFor('easy'));
    const hard = createWeek(4, settingsFor('hard'));
    check(easy.money === PRESETS.easy.startMoney && hard.money === PRESETS.hard.startMoney, 'start money follows the difficulty');
    let lies = 0;
    let total = 0;
    for (let seed = 0; seed < 200; seed++) {
        for (let day = 1; day <= 5; day++) {
            const easyJobs = generateDay({ seed: seed * 7 + day }, day, false, [], settingsFor('easy'));
            check(easyJobs.length === PRESETS.easy.customers[day - 1], 'Easy customer count');
            check(easyJobs.every((j) => j.faults.length <= 2 && !j.lie), 'Easy: honest customers');
            check(easyJobs.every((j) => j.faults.length === 1 || j.mods.includes('meddled')), 'Easy: no double faults');
            const hardJobs = generateDay({ seed: seed * 7 + day }, day, false, [], settingsFor('hard'));
            hardJobs.forEach((j) => {
                total += 1;
                if (j.lie) {
                    lies += 1;
                    check(j.lie !== FAULTS[j.faults[0]].group, 'a lie names a different symptom');
                }
            });
            const calm = generateDay({ seed: seed * 7 + day }, day, false, [], settingsFor('custom', { ...CUSTOM_DEFAULT, doubles: false, hardFaults: false, customers: 2 }));
            check(calm.every((j) => j.faults.every((f) => FAULTS[f].tier <= 2)), 'Custom: hard faults off');
            check(calm.every((j) => j.faults.length === 1 || j.mods.includes('meddled')), 'Custom: doubles off');
        }
    }
    check(lies > total * 0.15 && lies < total * 0.35, `Hard: some customers lie (${lies}/${total})`);

    const doa = benchWeek(['ramDead']);
    doa.settings = settingsFor('hard');
    let broken = 0;
    for (let i = 0; i < 200; i++) {
        doa.job.device.ram = 'dead';
        doa.tray = ['ram'];
        doa.clock = DAY_START;
        runFix(doa, 'newram');
        if (doa.job.device.ram === 'dead') broken += 1;
    }
    check(broken > 10 && broken < 60, `Hard: some new parts are dead on arrival (${broken}/200)`);

    const easyTip = benchWeek(['ramLoose']);
    easyTip.settings = settingsFor('easy');
    const before = easyTip.clock;
    check(useTip(easyTip)?.id === 'power' && easyTip.clock === before + TIP_MINUTES, 'Easy hint costs minutes');
    const normalTip = benchWeek(['ramLoose']);
    normalTip.settings = settingsFor('normal');
    const cash = normalTip.money;
    useTip(normalTip);
    check(normalTip.money === cash - TIP_PRICE, 'Normal hint costs money');
    const hardTip = benchWeek(['ramLoose']);
    hardTip.settings = settingsFor('hard');
    check(useTip(hardTip) === null, 'Hard has no hints');
}

function testHelp() {
    for (const id of FAULT_IDS) {
        const week = benchWeek([id]);
        let guard = 0;
        while (!isFixed(week.job) && guard++ < 20) {
            const hint = nextHint(week.job);
            if (hint.kind === 'done') break;
            play(week, hint.kind === 'fix' ? `fix:${hint.id}` : hint.id);
        }
        check(isFixed(week.job), `following hints must fix ${id}`);
        check(nextHint(week.job).kind === 'done', `hint must say done for ${id}`);

        const firstFix = FAULTS[id].solve.findIndex((s) => s.startsWith('fix:'));
        const fresh = benchWeek([id]);
        FAULTS[id].solve.slice(0, firstFix).forEach((s) => play(fresh, s));
        check(suspects(fresh.job, FAULT_IDS).includes(id), `suspects must include the real fault ${id}`);
        check(!suspects(fresh.job, FAULT_IDS.filter((f) => f !== id)).includes(id), 'suspects only lists known faults');
        check(suspects(fresh.job, FAULT_IDS).length <= 3, `the checks of ${id} should narrow it down: ${suspects(fresh.job, FAULT_IDS)}`);
    }
    check(measureState({ k: 'meter.rail', band: 'zero' }) === 'bad' && measureState({ k: 'meter.rail', band: 'ok' }) === 'ok', 'rail colours');
    check(measureState({ k: 'look.ram_high', band: 'loose' }) === null, 'inspections stay uncoloured');
    for (const id of FAULT_IDS) check(S.codex.entries[id]?.length === 3, `handbook entry for ${id}`);
    for (const id of ['easy', 'normal', 'hard', 'custom']) check(S.difficulty.lines[id] && S.difficulty.names[id], `difficulty text ${id}`);
}

function testDayFlow() {
    const week = createWeek(9);
    week.tutorialDone = true;
    beginDay(week);
    check(!dueCustomer(week) || week.arrivals[0].arrive <= week.clock, 'customers arrive on time');
    waitForNext(week);
    check(dueCustomer(week), 'waiting brings the next customer');
    week.clock += 500;
    dropImpatient(week);
    check(week.ledger.some((e) => e.outcome === 'walked'), 'impatient customers leave');
    const total = week.arrivals.length - week.index;
    week.clock = DAY_END;
    endDay(week);
    check(week.ledger.filter((e) => e.outcome === 'missed').length === total, 'the rest count as missed');

    const carry = createWeek(3);
    carry.tutorialDone = true;
    beginDay(carry);
    acceptJob(carry);
    endDay(carry);
    const rep = carry.rep;
    beginDay(carry);
    check(carry.rack.length === 1 && carry.rack[0].carried === 1, 'unfinished jobs stay on the rack');
    check(carry.rep === rep - 1, 'an unfinished job costs reputation');

    const closed = benchWeek(['psuDead']);
    closed.clock = DAY_END;
    check(runCheck(closed, 'stress') === null && runFix(closed, 'switch') === null, 'nothing runs after closing time');
}

function testSameSeed() {
    const a = createWeek(77);
    const b = createWeek(77);
    a.tutorialDone = true;
    b.tutorialDone = true;
    beginDay(a);
    beginDay(b);
    check(JSON.stringify(a.arrivals) === JSON.stringify(b.arrivals), 'same seed, same day');
    check(JSON.parse(JSON.stringify(a)).arrivals.length === a.arrivals.length, 'week survives being saved');
}

function testTexts() {
    for (const c of CHECKS) check(S.checks[c.id], `missing label for ${c.id}`);
    for (const f of FIXES) check(S.fixes[f.id], `missing label for ${f.id}`);
    for (const p of PARTS) check(S.parts[p.id], `missing part name ${p.id}`);
    for (const id of SPARES) check(S.parts[id], `missing spare ${id}`);
    for (const u of UPGRADES) check(S.upgrades[u.id], `missing upgrade ${u.id}`);
    for (const p of PERSONAS) check(S.personas[p.id]?.quirks?.length === 3, `missing persona ${p.id}`);
    for (const id of FAULT_IDS) {
        check(S.faults[id], `missing fault name ${id}`);
        check(S.clues[id]?.since && S.clues[id]?.change, `missing clue for ${id}`);
        check(S.symptoms[FAULTS[id].group], `missing symptoms ${FAULTS[id].group}`);
        for (const c of CHECKS) {
            for (const line of readCheck(job([id]), c.id, { seed: 2 })) check(S.lines[line.k], `missing line ${line.k}`);
        }
    }
    Object.entries(S.reviews).forEach(([k, list]) => list.forEach((r) => check(r.length <= 72, `review too long ${k}: ${r}`)));
    Object.keys(S.reviews).forEach((k) => { if (k !== 'missed' && k !== 'walked' && k !== 'abandoned') check(S.reactions[k], `missing reaction ${k}`); });
    for (const fix of FIXES) {
        if (!fix.part) continue;
        check(fixById(fix.id).part, 'part fix keeps its part');
    }
    check(fullPrice(job(['ramLoose'])) > 0, 'price sane');
}

export function runAll() {
    failures.length = 0;
    checks = 0;
    [testGroupsLookAlike, testFaultsCanBeToldApart, testEveryFaultIsSolvable, testHiddenFaults, testDiagnosisSeparates, testShelfAndProcedures, testPasteWindow, testMoneyAndHonesty, testGeneration, testWeeks, testDifficultyRules, testHelp, testDayFlow, testSameSeed, testTexts].forEach((t) => t());
    return { checks, failures: [...new Set(failures)], balance };
}

if (typeof process !== 'undefined' && process.argv?.[1]?.endsWith('selftest.mjs')) {
    const result = runAll();
    result.failures.forEach((f) => console.error(`FAIL ${f}`));
    console.log(`${result.checks - result.failures.length}/${result.checks} checks passed`);
    process.exitCode = result.failures.length ? 1 : 0;
}
