// Builds each day's jobs from the seed. Every job combines a person, a machine, one or two faults,
// complications and its own words, so no two feel the same.
import { PERSONAS } from '../data/personas.js';
import { FAULTS, FAULT_IDS, MEDDLE_FAULTS } from './faults.js';
import { createJob, fullPrice, chance } from './job.js';
import { DAY_START, DOUBLE_CHANCE, DOUBLE_FROM_DAY } from './rules.js';
import { PRESETS, LIE_CHANCE, HARD_DOUBLE_BONUS } from './difficulty.js';
import { between, nextRandom, pick, shuffled } from './rng.js';

const HERRINGS = [
    { part: 'ram', note: 'herring.dust' }, { part: 'ram', note: 'herring.ramlabel' },
    { part: 'gpu', note: 'herring.sag' }, { part: 'gpu', note: 'herring.rgb' },
    { part: 'board', note: 'herring.scratch' }, { part: 'board', note: 'herring.paperclip' }, { part: 'board', note: 'herring.discolour' },
    { part: 'ssd', note: 'herring.sticker' }, { part: 'ssd', note: 'herring.warm' },
    { part: 'cooler', note: 'herring.fluff' }, { part: 'cooler', note: 'herring.noise' },
    { part: 'psu', note: 'herring.hum' }, { part: 'psu', note: 'herring.age' },
    { part: 'headers', note: 'herring.cabletie' }, { part: 'headers', note: 'herring.oldcable' },
];

const BOARD_COLORS = ['#1f5a48', '#233a63', '#4a2f55', '#3a3f2a', '#222830', '#5a2f2a'];
const RAM_COLORS = ['#2f6fa0', '#a03f3f', '#3f7d4f', '#8a7a3f', '#6b4fa0'];
const COOLERS = ['stock', 'tower'];
const MODS = ['rush', 'meddled', 'stingy', 'vip', 'tiny'];

const tierCap = (dayNo, settings) => Math.min(settings.hardFaults ? 3 : 2, 1 + dayNo);
const GROUPS = [...new Set(FAULT_IDS.map((id) => FAULTS[id].group))];

function chooseFaults(rng, dayNo, spec, settings) {
    const allowed = FAULT_IDS.filter((id) => FAULTS[id].tier <= tierCap(dayNo, settings) && (spec.hasGpu || !FAULTS[id].gpu));
    const first = pick(rng, allowed);
    const bonus = settings.id === 'hard' ? HARD_DOUBLE_BONUS : 0;
    if (!settings.doubles || dayNo < DOUBLE_FROM_DAY || !chance(rng, DOUBLE_CHANCE + bonus + dayNo * 0.04)) return [first];
    const partners = allowed.filter((id) => FAULTS[id].hidden && FAULTS[id].slot !== FAULTS[first].slot);
    return partners.length ? [first, pick(rng, partners)] : [first];
}

function buildSpec(rng, faults) {
    const weak = faults.includes('psuWeak');
    const hasGpu = faults.some((f) => FAULTS[f].gpu) || weak || chance(rng, 0.65);
    const gpuWatts = hasGpu ? Math.round(between(rng, 5, 11)) * 50 : 0;
    return {
        hasGpu,
        year: 2012 + Math.floor(nextRandom(rng) * 13),
        psuWatts: weak ? Math.max(350, gpuWatts - 150) : Math.max(450, gpuWatts + 100),
        gpuWatts: weak ? Math.max(gpuWatts, 600) : gpuWatts,
        ramSticks: chance(rng, 0.4) ? 4 : 2,
        boardColor: pick(rng, BOARD_COLORS),
        ramColor: pick(rng, RAM_COLORS),
        cooler: pick(rng, COOLERS),
    };
}

function chooseMods(rng, dayNo) {
    const mods = [];
    if (dayNo === 1 && chance(rng, 0.5)) return mods;
    const count = chance(rng, 0.25 + dayNo * 0.1) ? 2 : 1;
    for (const mod of shuffled(rng, MODS).slice(0, count)) {
        mods.push(mod);
    }
    return mods;
}

function buildJob(rng, persona, dayNo, arrive, settings) {
    const spec0 = { hasGpu: chance(rng, 0.7) };
    let faults = chooseFaults(rng, dayNo, spec0, settings);
    const spec = { ...buildSpec(rng, faults), hasGpu: spec0.hasGpu || faults.some((f) => FAULTS[f].gpu) || faults.includes('psuWeak') };
    if (!spec.hasGpu) spec.gpuWatts = 0;
    const mods = chooseMods(rng, dayNo);
    if (mods.includes('meddled')) {
        const taken = faults.map((f) => FAULTS[f].slot);
        const options = MEDDLE_FAULTS.filter((f) => !taken.includes(FAULTS[f].slot));
        if (options.length) faults = [...faults, pick(rng, options)];
    }
    const job = createJob({
        persona: persona.id,
        savvy: persona.savvy,
        faults,
        spec,
        herring: pick(rng, HERRINGS),
        mods,
        arrive,
        text: { greet: Math.floor(nextRandom(rng) * 1000), symptom: Math.floor(nextRandom(rng) * 1000), quirk: Math.floor(nextRandom(rng) * 1000), since: Math.floor(nextRandom(rng) * 1000), change: Math.floor(nextRandom(rng) * 1000), data: Math.floor(nextRandom(rng) * 1000) },
    });
    const price = fullPrice(job);
    const margin = mods.includes('stingy') ? 1.02 : 1.2;
    job.budget = Math.round(price * margin + between(rng, 15, 60));
    if (faults.includes('gpuDead') && spec.year < 2018) job.budget = Math.round(between(rng, 120, 190));
    const hours = mods.includes('rush') ? between(rng, 1.5, 2.5) : between(rng, 3, 6);
    job.due = Math.max(arrive + 45, Math.round((arrive + hours * 60 + settings.dueBonus) / 15) * 15);
    if (settings.surprises && chance(rng, LIE_CHANCE)) job.lie = pick(rng, GROUPS.filter((g) => g !== FAULTS[faults[0]].group));
    return job;
}

export function generateDay(rng, dayNo, withTutorial, returning = [], settings = { ...PRESETS.normal, id: 'normal' }) {
    const people = shuffled(rng, PERSONAS).filter((p) => !returning.includes(p.id));
    const jobs = [];
    const count = settings.customers[dayNo - 1];
    const gap = Math.min(120, 360 / count);
    let arrive = DAY_START + 15;
    if (withTutorial) {
        const novak = PERSONAS.find((p) => p.id === 'novak');
        const job = createJob({ persona: 'novak', savvy: false, faults: ['ramLoose'], budget: 110, arrive: DAY_START, due: 780, tutorial: true });
        job.text = { greet: 0, symptom: 0, quirk: 0, since: 0, change: 0, data: 0 };
        job.spec = { hasGpu: true, psuWatts: 500, gpuWatts: 300, ramSticks: 2, year: 2019, boardColor: BOARD_COLORS[0], ramColor: RAM_COLORS[0], cooler: 'stock' };
        jobs.push(job);
        people.splice(people.findIndex((p) => p.id === novak.id), 1);
        arrive += 60;
    }
    for (const persona of people) {
        if (jobs.length >= count) break;
        jobs.push(buildJob(rng, persona, dayNo, Math.round(arrive / 5) * 5, settings));
        arrive += gap * between(rng, 0.6, 1.4);
    }
    return jobs;
}
