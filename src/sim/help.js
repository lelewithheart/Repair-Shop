// Help for learners: which readings are out of range, what to try next, and which known
// faults still fit what the player has seen.
import { FAULTS, FAULT_IDS } from './faults.js';
import { createJob, readCheck, HEALTHY } from './job.js';

// Measured values only. Inspection text stays uncoloured, so looking still needs thinking.
const BAD_MEASURES = {
    'meter.rail': ['zero'],
    'meter.pg_none': ['zero'],
    'meter.battery': ['flat'],
    'stress.values': ['hot', 'sag'],
    'stress.shutdown': ['crash'],
    'stress.crash': ['bsod'],
    'drive.values': ['bad'],
    'drive.pending': ['bad'],
    'memtest.errors': ['bad'],
    'scan.adware': ['adware'],
    'scan.rootkit': ['rootkit'],
};

export function measureState(line) {
    const bad = BAD_MEASURES[line.k];
    if (!bad) return null;
    return bad.includes(line.band) ? 'bad' : 'ok';
}

const measuresOk = new Set(['meter.rail', 'meter.pg', 'meter.battery', 'stress.values', 'stress.passed', 'drive.values', 'memtest.clean', 'scan.clean']);
export const isMeasure = (line) => measuresOk.has(line.k) || Boolean(BAD_MEASURES[line.k]);

// A fault is still there when its component is still in the broken state, or for data faults
// while the backup, swap or restore steps are missing.
export function faultActive(job, id) {
    const fault = FAULTS[id];
    const broken = Object.entries(fault.set).some(([key, value]) => job.device[key] === value);
    if (broken) return true;
    if (fault.needs.includes('restore')) return !job.restored;
    return false;
}

function stepDone(job, step) {
    if (step.startsWith('fix:')) return job.done.includes(step.slice(4));
    const result = job.results[step];
    return Boolean(result && !result.stale);
}

// The next useful step, following uncle's route for the fault that blocks the others first.
export function nextHint(job) {
    const active = job.faults.filter((id) => faultActive(job, id));
    if (!active.length) return { kind: 'done' };
    active.sort((a, b) => (FAULTS[a].hidden ? 1 : 0) - (FAULTS[b].hidden ? 1 : 0));
    const route = FAULTS[active[0]].solve;
    const todo = route.find((step) => !stepDone(job, step)) ?? route[route.length - 1];
    if (todo.startsWith('fix:')) return { kind: 'fix', id: todo.slice(4) };
    return { kind: 'check', id: todo };
}

const signature = (lines) => lines.filter((l) => l.band !== 'note').map((l) => `${l.k}:${l.band}`).join('|');

// Known faults that would show exactly what the player has seen so far.
export function suspects(job, known) {
    const seen = Object.values(job.results).filter((r) => !r.stale && r.id !== 'customer');
    return FAULT_IDS.filter((id) => known.includes(id)).filter((id) => {
        const probe = createJob({ persona: job.persona, faults: [id], spec: job.spec });
        Object.assign(probe.device, Object.fromEntries(Object.keys(HEALTHY).filter((k) => job.device[k] !== HEALTHY[k] && !job.faults.some((f) => k in FAULTS[f].set)).map((k) => [k, job.device[k]])));
        return seen.every((result) => signature(readCheck(probe, result.id, { seed: 1 })) === signature(result.lines));
    });
}
