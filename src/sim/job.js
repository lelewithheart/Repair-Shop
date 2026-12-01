// One repair job: the hidden state of the machine, what each check shows and what each fix does.
import { RAILS, BENCH_FEE, LABOUR_PER_MIN, PART_MARKUP, PAD_FACTOR, INVENT_FEE, partById, fixById } from './rules.js';
import { FAULTS } from './faults.js';
import { between, nextRandom } from './rng.js';

export const HEALTHY = {
    switchOn: true, psu: 'ok', front: 'ok', ram: 'ok', cpuCable: 'ok', board: 'ok', gpuPower: 'ok', gpu: 'ok', port: 'gpu',
    cmos: 'ok', sata: 'ok', ssd: 'ok', malware: null, paste: 'ok', fan: 'ok', dust: false,
};

const DEFAULT_SPEC = { hasGpu: true, psuWatts: 650, gpuWatts: 300, ramSticks: 2, year: 2020 };

export function createJob({ persona, savvy = false, faults, budget = 500, spec = DEFAULT_SPEC, herring = null, mods = [], text = {}, arrive = 540, due = 1020, tutorial = false }) {
    const device = { ...HEALTHY };
    faults.forEach((id) => Object.assign(device, FAULTS[id].set));
    return {
        persona, savvy, faults, budget, spec, herring, mods, text, arrive, due, tutorial,
        warranty: false,
        carried: 0,
        device,
        needed: [...new Set(faults.flatMap((id) => FAULTS[id].needs))],
        answers: [],
        results: {},
        notes: [],
        screen: null,
        done: [],
        backedUp: false,
        wiped: false,
        restored: false,
        zapped: false,
    };
}

export const hasStandby = (d) => d.switchOn && d.psu !== 'dead';
const starts = (d) => hasStandby(d) && d.front === 'ok';
const passesPost = (d) => starts(d) && d.ram !== 'loose' && d.ram !== 'dead' && d.cpuCable === 'ok' && d.board === 'ok';
const hasImage = (d) => passesPost(d) && d.gpuPower === 'ok' && d.gpu === 'ok' && d.port === 'gpu';
export const boots = (d) => hasImage(d) && d.cmos === 'ok' && d.sata === 'ok';
const hot = (d) => d.paste !== 'ok' || d.fan !== 'ok' || d.dust;

const dataMustSurvive = (job) => job.needed.includes('clone');

export const dataLost = (job) => dataMustSurvive(job) && (job.device.ssd === 'ok' && job.device.malware === null) && !job.restored;

export function isFixed(job) {
    const d = job.device;
    return !job.zapped && !dataLost(job) && Object.keys(HEALTHY).every((key) => d[key] === HEALTHY[key]);
}

export const isUneconomic = (job) => job.budget < fullPrice(job);

// `band` is the meaning of a line. The player only sees the text, the self-test compares bands.
const line = (k, band, v = {}) => ({ k, band, v });
const fmt = (n, digits = 2) => n.toFixed(digits);

// What the machine does when you press the button. Faults of one group look identical here.
export function powerState(d) {
    if (!starts(d)) return { screen: 'off', led: null, fans: false };
    if (d.ram === 'loose' || d.ram === 'dead') return { screen: 'black', led: 'RAM', fans: true, beeps: true };
    if (d.cpuCable !== 'ok' || d.board !== 'ok') return { screen: 'black', led: 'CPU', fans: true };
    if (!hasImage(d)) return { screen: 'nosignal', led: 'VGA', fans: true };
    if (!boots(d)) return { screen: 'noboot', led: 'BOOT', fans: true };
    if (d.ssd !== 'ok' || d.malware || d.ram === 'bad') return { screen: 'unstable', led: null, fans: true };
    return { screen: 'desktop', led: null, fans: true };
}

function power(job) {
    const state = powerState(job.device);
    job.screen = state;
    const out = [line(`power.${state.screen}`, state.screen)];
    if (state.led) out.push(line('power.led', state.led, { led: state.led }));
    if (state.beeps) out.push(line('power.beeps', 'beeps'));
    return out;
}

function rear(d) {
    return [
        line(d.switchOn ? 'rear.on' : 'rear.off', d.switchOn ? 'on' : 'off'),
        line(d.port === 'gpu' ? 'rear.port_gpu' : 'rear.port_onboard', d.port),
    ];
}

const herringFor = (job, part) => (job.herring?.part === part ? [line(job.herring.note, 'note')] : []);

const INSPECT = {
    ram: (job) => [line(job.device.ram === 'loose' ? 'look.ram_high' : 'look.ram_ok', job.device.ram === 'loose' ? 'loose' : 'ok')],
    cooler: (job) => {
        const d = job.device;
        return [line(d.fan === 'dead' ? 'look.fan_stiff' : 'look.fan_ok', d.fan), line(d.dust ? 'look.fins_dusty' : 'look.fins_ok', d.dust ? 'dusty' : 'ok')];
    },
    gpu: (job) => (job.spec.hasGpu ? [line(job.device.gpuPower === 'ok' ? 'look.gpu_ok' : 'look.gpu_loose', job.device.gpuPower)] : [line('look.no_gpu', 'none')]),
    psu: (job) => [line('look.psu_label', job.device.psu === 'weak' ? 'small' : 'fits', { psu: job.spec.psuWatts, gpu: job.spec.gpuWatts })],
    board: (job) => [line(job.device.board === 'ok' ? 'look.board_ok' : 'look.board_caps', job.device.board)],
    headers: (job) => {
        const d = job.device;
        return [line(d.front === 'ok' ? 'look.front_ok' : 'look.front_off', d.front), line(d.cpuCable === 'ok' ? 'look.cpu8_ok' : 'look.cpu8_off', d.cpuCable)];
    },
    ssd: (job) => [line(job.device.sata === 'ok' ? 'look.sata_ok' : 'look.sata_loose', job.device.sata)],
};

function meter(d, id, rng) {
    const rail = RAILS[id];
    if (!hasStandby(d)) return [line('meter.rail', 'zero', { name: rail.name, value: '0.00', min: rail.min, max: rail.max })];
    const value = fmt(rail.nom + between(rng, -0.02, 0.02) * rail.nom);
    return [line('meter.rail', 'ok', { name: rail.name, value, min: rail.min, max: rail.max })];
}

function meterBattery(d, rng) {
    const flat = d.cmos !== 'ok';
    return [line('meter.battery', flat ? 'flat' : 'ok', { value: fmt(flat ? between(rng, 1.9, 2.3) : between(rng, 2.95, 3.15)) })];
}

function psutester(d, rng) {
    const pg = hasStandby(d) ? line('meter.pg', 'ok', { ms: Math.round(between(rng, 180, 320)) }) : line('meter.pg_none', 'zero');
    return [...Object.keys(RAILS).flatMap((id) => meter(d, id, rng)), pg];
}

// Spare parts prove one thing: does the machine behave differently with a known-good part?
function swap(d) {
    const healed = { ...d, switchOn: true, psu: 'ok' };
    return [line('try.result', powerState(healed).screen === powerState(d).screen ? 'same' : 'changed', { result: powerState(healed).screen })];
}

function tryRam(d) {
    const healed = { ...d, ram: 'ok' };
    return [line('try.result', powerState(healed).screen === powerState(d).screen ? 'same' : 'changed', { result: powerState(healed).screen })];
}

function tryGpu(d) {
    const healed = { ...d, gpuPower: 'ok', gpu: 'ok' };
    return [line('try.result', powerState(healed).screen === powerState(d).screen ? 'same' : 'changed', { result: powerState(healed).screen })];
}

function stress(d, rng) {
    if (!boots(d)) return [line('soft.noboot', 'noboot')];
    if (hot(d)) {
        return [line('stress.values', 'hot', { temp: Math.round(between(rng, 96, 101)), volts: fmt(between(rng, 11.78, 11.95)) }), line('stress.shutdown', 'crash', { after: Math.round(between(rng, 2, 9)) })];
    }
    if (d.psu === 'weak') {
        return [line('stress.values', 'sag', { temp: Math.round(between(rng, 66, 74)), volts: fmt(between(rng, 11.02, 11.32)) }), line('stress.shutdown', 'crash', { after: Math.round(between(rng, 1, 3)) })];
    }
    const values = line('stress.values', 'ok', { temp: Math.round(between(rng, 62, 78)), volts: fmt(between(rng, 11.72, 12.02)) });
    if (d.ram === 'bad') return [values, line('stress.crash', 'bsod', { after: Math.round(between(rng, 4, 22)) })];
    return [values, line('stress.passed', 'ok')];
}

function drive(d, rng) {
    if (!boots(d)) return [line('soft.noboot', 'noboot')];
    if (d.ssd !== 'ok') {
        return [line('drive.values', 'bad', { health: Math.round(between(rng, 22, 48)), bad: Math.round(between(rng, 300, 1500)) }), line('drive.pending', 'bad')];
    }
    return [line('drive.values', 'ok', { health: Math.round(between(rng, 78, 100)), bad: Math.round(between(rng, 0, 4)) })];
}

function memtest(d, rng) {
    if (!boots(d)) return [line('soft.noboot', 'noboot')];
    if (d.ram === 'bad') return [line('memtest.errors', 'bad', { errors: Math.round(between(rng, 3, 240)) })];
    return [line('memtest.clean', 'ok')];
}

function scan(d, rng) {
    if (!boots(d)) return [line('soft.noboot', 'noboot')];
    if (d.malware === 'adware') return [line('scan.adware', 'adware', { count: Math.round(between(rng, 7, 61)) }), line('scan.adware_todo', 'adware')];
    if (d.malware === 'rootkit') return [line('scan.rootkit', 'rootkit'), line('scan.rootkit_todo', 'rootkit')];
    return [line('scan.clean', 'ok')];
}

export function readCheck(job, id, rng) {
    const d = job.device;
    if (id === 'power') return power(job);
    if (id === 'rear') return rear(d);
    if (id.startsWith('inspect_')) {
        const part = id.slice(8);
        return [...INSPECT[part](job), ...herringFor(job, part)];
    }
    if (id === 'meter_bat') return meterBattery(d, rng);
    if (id.startsWith('meter_')) return meter(d, id, rng);
    if (id === 'psutester') return psutester(d, rng);
    if (id === 'swap') return swap(d);
    if (id === 'tryram') return tryRam(d);
    if (id === 'trygpu') return tryGpu(d);
    if (id === 'stress') return stress(d, rng);
    if (id === 'drive') return drive(d, rng);
    if (id === 'memtest') return memtest(d, rng);
    return scan(d, rng);
}

const SIMPLE = {
    switch: ['switchOn', true, false],
    port: ['port', 'gpu', 'onboard'],
    gpucable: ['gpuPower', 'ok', 'loose'],
    cpucable: ['cpuCable', 'ok', 'off'],
    reheader: ['front', 'ok', 'off'],
    satacable: ['sata', 'ok', 'loose'],
    dustclean: ['dust', false, true],
};

// Applies a repair. `good` is the result of a skilled step. Returns the message key for the player.
export function applyFix(job, id, good = true) {
    const d = job.device;
    if (SIMPLE[id]) {
        const [key, fixed, broken] = SIMPLE[id];
        job.done.push(id);
        if (d[key] !== broken) return `fix.${id}_same`;
        d[key] = fixed;
        return `fix.${id}`;
    }
    switch (id) {
        case 'reseat':
            job.done.push(id);
            if (d.ram !== 'loose') return 'fix.reseat_same';
            d.ram = 'ok';
            return 'fix.reseat';
        case 'clone':
            if (!boots(d)) return 'fix.needs_boot';
            job.done.push(id);
            job.backedUp = true;
            return 'fix.clone';
        case 'restore':
            if (!job.backedUp) return 'fix.restore_nobackup';
            if (!boots(d)) return 'fix.needs_boot';
            if (d.ssd !== 'ok' || d.malware) return 'fix.restore_early';
            job.done.push(id);
            job.restored = true;
            return 'fix.restore';
        case 'clean':
            if (!boots(d)) return 'fix.needs_boot';
            job.done.push(id);
            if (d.malware === 'rootkit') return 'fix.clean_rootkit';
            if (!d.malware) return 'fix.clean_nothing';
            d.malware = null;
            return 'fix.clean';
        case 'wipe':
            if (!boots(d)) return 'fix.needs_boot';
            job.done.push(id);
            d.malware = null;
            return 'fix.wipe';
        case 'openpsu':
            job.zapped = true;
            return 'fix.zap';
        case 'repaste':
            job.done.push(id);
            if (!good) return 'fix.repaste_bad';
            d.paste = 'ok';
            return 'fix.repaste';
        case 'recap':
            job.done.push(id);
            if (d.board === 'ok') return 'fix.recap_same';
            if (!good) {
                d.board = 'burnt';
                return 'fix.recap_bad';
            }
            d.board = 'ok';
            return 'fix.recap';
        case 'newfan':
            d.fan = 'ok';
            break;
        case 'newbat':
            d.cmos = 'ok';
            break;
        case 'newram':
            d.ram = 'ok';
            break;
        case 'newpsu':
            d.psu = 'ok';
            d.switchOn = true;
            break;
        case 'newssd':
            d.ssd = 'ok';
            d.sata = 'ok';
            d.malware = null;
            break;
        case 'newgpu':
            d.gpu = 'ok';
            d.gpuPower = 'ok';
            break;
        case 'newboard':
            d.board = 'ok';
            d.cmos = 'ok';
            d.front = 'ok';
            d.cpuCable = 'ok';
            break;
        default:
            break;
    }
    job.done.push(id);
    return 'fix.installed';
}

// A dead-on-arrival part leaves its component broken again.
const DEAD_PART = {
    newfan: ['fan', 'dead'], newbat: ['cmos', 'flat'], newram: ['ram', 'dead'], newpsu: ['psu', 'dead'],
    newssd: ['ssd', 'failing'], newgpu: ['gpu', 'dead'], newboard: ['board', 'caps'],
};

export function breakNewPart(job, id) {
    const dead = DEAD_PART[id];
    if (!dead) return;
    job.device[dead[0]] = dead[1];
    job.doa = (job.doa ?? 0) + 1;
}

const priceOf = (fixIds) => fixIds.reduce((sum, id) => {
    const fix = fixById(id);
    return sum + fix.min * LABOUR_PER_MIN + (fix.part ? partById(fix.part).cost * PART_MARKUP : 0);
}, 0);

// Parts fitted by mistake cannot be billed fairly, they are the shop's problem.
export const billedFixes = (job) => [...new Set(job.done)].filter((id) => job.needed.includes(id));
export const wastedParts = (job) => job.done.filter((id) => fixById(id).part && !job.needed.includes(id));

export function quote(job) {
    const fair = Math.round(BENCH_FEE + priceOf(billedFixes(job)));
    return { fair, pad: Math.round(fair * PAD_FACTOR), invent: fair + INVENT_FEE, free: 0 };
}

export const fullPrice = (job) => Math.round(BENCH_FEE + priceOf(job.needed));

export const chance = (rng, p) => nextRandom(rng) < p;
