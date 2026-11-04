// Balance values and the catalogue of checks, repairs, parts and upgrades.
export const DAY_START = 9 * 60;
export const DAY_END = 17 * 60;
export const WEEK_DAYS = 5;
export const CUSTOMERS_BY_DAY = [4, 5, 6, 6, 7];
export const START_MONEY = 250;
export const START_REP = 12;
export const MAX_REP = 20;
export const RENT = 1200;

export const BENCH_FEE = 50;
export const LABOUR_PER_MIN = 0.7;
export const ADVICE_FEE = 30;
export const PART_MARKUP = 1.3;
export const PAD_FACTOR = 1.5;
export const INVENT_FEE = 100;
export const RUSH_FACTOR = 1.5;
export const RUSH_MIN = 45;
export const HANDOVER_MIN = 10;
export const INTAKE_MIN = 10;
export const QUESTION_MIN = 3;
export const SWITCH_JOB_MIN = 5;
export const TAKE_MIN = 3;
export const ZAP_MIN = 120;
export const COFFEE_MIN = 30;
export const PATIENCE_MIN = 50;
export const RACK_SIZE = 3;
export const TRAY_SIZE = 3;
export const RUSH_TIP = 30;

export const EXPOSE_CHANCE = 0.35;
export const EXPOSE_REP = 3;
export const FRAUD_LIMIT = 2;
export const FRAUD_FINE = 300;
export const DOUBLE_CHANCE = 0.45;
export const DOUBLE_FROM_DAY = 2;

// Every check. `software` needs a booting machine, `spare` a test part on the tray.
export const CHECKS = [
    { id: 'power', min: 5 },
    { id: 'rear', min: 5 },
    { id: 'inspect_ram', min: 8 },
    { id: 'inspect_cooler', min: 8 },
    { id: 'inspect_gpu', min: 8 },
    { id: 'inspect_psu', min: 6 },
    { id: 'inspect_board', min: 10 },
    { id: 'inspect_headers', min: 8 },
    { id: 'inspect_ssd', min: 8 },
    { id: 'meter_12', min: 4 },
    { id: 'meter_5', min: 4 },
    { id: 'meter_33', min: 4 },
    { id: 'meter_bat', min: 4 },
    { id: 'psutester', min: 6, needs: 'tester' },
    { id: 'swap', min: 15, spare: 'test_psu' },
    { id: 'tryram', min: 12, spare: 'test_ram' },
    { id: 'trygpu', min: 15, spare: 'test_gpu' },
    { id: 'stress', min: 30, software: true },
    { id: 'drive', min: 20, software: true },
    { id: 'memtest', min: 40, software: true },
    { id: 'scan', min: 30, software: true },
];

// Repairs. `part` must be on the tray, fetched from the shelf.
export const FIXES = [
    { id: 'switch', min: 2 },
    { id: 'port', min: 3 },
    { id: 'reseat', min: 8 },
    { id: 'gpucable', min: 5 },
    { id: 'cpucable', min: 8 },
    { id: 'reheader', min: 10 },
    { id: 'satacable', min: 8 },
    { id: 'dustclean', min: 20 },
    { id: 'clone', min: 35 },
    { id: 'restore', min: 30 },
    { id: 'clean', min: 35 },
    { id: 'wipe', min: 50 },
    { id: 'openpsu', min: 0 },
    { id: 'repaste', min: 20, part: 'paste', mini: 'paste' },
    { id: 'recap', min: 45, part: 'caps', mini: 'solder' },
    { id: 'newfan', min: 15, part: 'fan' },
    { id: 'newbat', min: 8, part: 'battery' },
    { id: 'newram', min: 12, part: 'ram' },
    { id: 'newpsu', min: 30, part: 'psu' },
    { id: 'newssd', min: 30, part: 'ssd' },
    { id: 'newgpu', min: 25, part: 'gpu' },
    { id: 'newboard', min: 90, part: 'board' },
];

export const PARTS = [
    { id: 'paste', cost: 3 },
    { id: 'battery', cost: 3 },
    { id: 'caps', cost: 8 },
    { id: 'fan', cost: 15 },
    { id: 'ram', cost: 45 },
    { id: 'psu', cost: 60 },
    { id: 'ssd', cost: 70 },
    { id: 'board', cost: 110 },
    { id: 'gpu', cost: 220 },
];

export const SPARES = ['test_ram', 'test_psu', 'test_gpu'];

export const START_STOCK = { paste: 2, battery: 1, caps: 1, fan: 1, ram: 1, psu: 1, ssd: 1, board: 0, gpu: 0 };

export const UPGRADES = [
    { id: 'tester', cost: 90 },
    { id: 'camera', cost: 150 },
    { id: 'coffee', cost: 120 },
    { id: 'supplier', cost: 200 },
    { id: 'rack', cost: 120 },
    { id: 'station', cost: 180 },
];

export const checkById = (id) => CHECKS.find((c) => c.id === id);
export const fixById = (id) => FIXES.find((f) => f.id === id);
export const partById = (id) => PARTS.find((p) => p.id === id);

export function partCost(id, upgrades) {
    const cost = partById(id).cost;
    return upgrades.includes('supplier') ? Math.ceil(cost * 0.8) : cost;
}

export function checkMinutes(id, upgrades, slow = 1) {
    const base = id === 'stress' && upgrades.includes('camera') ? 15 : checkById(id).min;
    return Math.round(base * slow);
}

export const rackSize = (upgrades) => RACK_SIZE + (upgrades.includes('rack') ? 2 : 0);

// Thermal paste mini-game: the blob radius grows while held, the green ring is the target.
export const PASTE_SPEED = 12;
export const PASTE_MIN = 15;
export const PASTE_MAX = 24;
export const PASTE_LIMIT = 34;

export function pasteVerdict(radius) {
    if (radius < PASTE_MIN) return 'low';
    return radius > PASTE_MAX ? 'high' : 'ok';
}

// Limits from SOP_Netzteil_Diagnose.
export const RAILS = {
    meter_12: { name: '+12V', nom: 12, min: 11.4, max: 12.6 },
    meter_5: { name: '+5V', nom: 5, min: 4.75, max: 5.25 },
    meter_33: { name: '+3.3V', nom: 3.3, min: 3.13, max: 3.47 },
};
