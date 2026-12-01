// Difficulty presets. Every rule that changes with difficulty reads from week.settings.
// `customers` is the count per day, Monday to Friday.
export const PRESETS = {
    easy: {
        customers: [2, 3, 3, 3, 4], patience: 100, dueBonus: 120, doubles: false, hardFaults: true,
        rent: 600, startMoney: 300, surprises: false,
        codex: 'open', colors: true, tip: 'time', suspects: true,
    },
    normal: {
        customers: [4, 5, 6, 6, 7], patience: 50, dueBonus: 0, doubles: true, hardFaults: true,
        rent: 1200, startMoney: 250, surprises: false,
        codex: 'unlock', colors: true, tip: 'money', suspects: false,
    },
    hard: {
        customers: [5, 6, 6, 7, 7], patience: 40, dueBonus: -30, doubles: true, hardFaults: true,
        rent: 1050, startMoney: 200, surprises: true,
        codex: 'unlock', colors: false, tip: 'off', suspects: false,
    },
};

export const DIFFICULTY_IDS = ['easy', 'normal', 'hard', 'custom'];

export const TIP_MINUTES = 5;
export const TIP_PRICE = 50;
export const DOA_CHANCE = 0.15;
export const LIE_CHANCE = 0.25;
export const HARD_DOUBLE_BONUS = 0.15;

// Custom: one value per slider, turned into full settings by customSettings().
export const CUSTOM_DEFAULT = {
    customers: 4, patience: 50, dueBonus: 0, rent: 1200, startMoney: 250,
    doubles: true, hardFaults: true, surprises: false,
    codex: 'unlock', colors: true, tip: 'money', suspects: false,
};

export const CUSTOM_RANGES = {
    customers: { min: 1, max: 9, step: 1 },
    patience: { min: 20, max: 150, step: 10 },
    dueBonus: { min: -60, max: 240, step: 30 },
    rent: { min: 0, max: 2500, step: 100 },
    startMoney: { min: 100, max: 800, step: 50 },
};

export const CUSTOM_CHOICES = {
    doubles: [true, false],
    hardFaults: [true, false],
    surprises: [false, true],
    codex: ['open', 'unlock', 'off'],
    colors: [true, false],
    tip: ['time', 'money', 'off'],
    suspects: [false, true],
};

export function customSettings(custom) {
    const n = custom.customers;
    return {
        ...custom,
        customers: [n, n + 1, n + 1, n + 2, n + 2].map((c) => Math.max(1, Math.min(10, c))),
    };
}

export function settingsFor(id, custom = CUSTOM_DEFAULT) {
    const settings = id === 'custom' ? customSettings(custom) : { ...PRESETS[id] };
    return { ...settings, id };
}
