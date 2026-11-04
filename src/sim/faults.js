// The faults a machine can have. Faults in one `group` look the same when you press POWER, so the
// first look only narrows it down. `solve` is a short honest route, the self-test plays it through.
// `slot` keeps double faults apart: two faults never touch the same component.
export const FAULTS = {
    switch: { tier: 1, group: 'dead', slot: 'psu', set: { switchOn: false }, needs: ['switch'], solve: ['power', 'rear', 'fix:switch', 'power'] },
    psuDead: { tier: 1, group: 'dead', slot: 'psu', set: { psu: 'dead' }, needs: ['newpsu'], solve: ['power', 'rear', 'meter_5', 'fix:newpsu', 'power'] },
    frontPanel: { tier: 2, group: 'dead', slot: 'header', set: { front: 'off' }, needs: ['reheader'], solve: ['power', 'rear', 'meter_5', 'inspect_headers', 'fix:reheader', 'power'] },

    ramLoose: { tier: 1, group: 'ramled', slot: 'ram', set: { ram: 'loose' }, needs: ['reseat'], solve: ['power', 'inspect_ram', 'fix:reseat', 'power'] },
    ramDead: { tier: 2, group: 'ramled', slot: 'ram', set: { ram: 'dead' }, needs: ['newram'], solve: ['power', 'inspect_ram', 'tryram', 'fix:newram', 'power'] },

    cpuPower: { tier: 2, group: 'cpuled', slot: 'header', set: { cpuCable: 'off' }, needs: ['cpucable'], solve: ['power', 'inspect_headers', 'fix:cpucable', 'power'] },
    boardCaps: { tier: 3, group: 'cpuled', slot: 'board', set: { board: 'caps' }, needs: ['recap'], solve: ['power', 'inspect_headers', 'inspect_board', 'fix:recap', 'power'] },

    gpuCable: { tier: 1, group: 'vgaled', slot: 'gpu', set: { gpuPower: 'loose' }, needs: ['gpucable'], gpu: true, solve: ['power', 'rear', 'inspect_gpu', 'fix:gpucable', 'power'] },
    monitorPort: { tier: 1, group: 'vgaled', slot: 'port', set: { port: 'onboard' }, needs: ['port'], gpu: true, solve: ['power', 'rear', 'fix:port', 'power'] },
    gpuDead: { tier: 3, group: 'vgaled', slot: 'gpu', set: { gpu: 'dead' }, needs: ['newgpu'], gpu: true, solve: ['power', 'rear', 'inspect_gpu', 'trygpu', 'fix:newgpu', 'power'] },

    cmos: { tier: 2, group: 'noboot', slot: 'battery', set: { cmos: 'flat' }, needs: ['newbat'], solve: ['power', 'inspect_ssd', 'meter_bat', 'fix:newbat', 'power'] },
    sataCable: { tier: 2, group: 'noboot', slot: 'drive', set: { sata: 'loose' }, needs: ['satacable'], solve: ['power', 'inspect_ssd', 'fix:satacable', 'power'] },

    ssdFailing: { tier: 2, group: 'unstable', slot: 'drive', set: { ssd: 'failing' }, needs: ['clone', 'newssd', 'restore'], solve: ['power', 'drive', 'fix:clone', 'fix:newssd', 'fix:restore', 'power'], hidden: true },
    malware: { tier: 2, group: 'unstable', slot: 'system', set: { malware: 'adware' }, needs: ['clean'], solve: ['power', 'drive', 'scan', 'fix:clean', 'power'], hidden: true },
    rootkit: { tier: 3, group: 'unstable', slot: 'system', set: { malware: 'rootkit' }, needs: ['clone', 'wipe', 'restore'], solve: ['power', 'drive', 'scan', 'fix:clone', 'fix:wipe', 'fix:restore', 'power'], hidden: true },
    ramBad: { tier: 3, group: 'unstable', slot: 'ram', set: { ram: 'bad' }, needs: ['newram'], solve: ['power', 'drive', 'memtest', 'fix:newram', 'power'], hidden: true },

    psuWeak: { tier: 2, group: 'load', slot: 'psu', set: { psu: 'weak' }, needs: ['newpsu'], solve: ['power', 'stress', 'inspect_psu', 'fix:newpsu', 'stress'], hidden: true },
    pasteDry: { tier: 2, group: 'load', slot: 'cooling', set: { paste: 'dry' }, needs: ['repaste'], solve: ['power', 'stress', 'inspect_cooler', 'fix:repaste', 'stress'], hidden: true },
    fanDead: { tier: 3, group: 'load', slot: 'cooling', set: { fan: 'dead' }, needs: ['newfan'], solve: ['power', 'stress', 'inspect_cooler', 'fix:newfan', 'stress'], hidden: true },
    dust: { tier: 1, group: 'load', slot: 'cooling', set: { dust: true }, needs: ['dustclean'], solve: ['power', 'stress', 'inspect_cooler', 'fix:dustclean', 'stress'], hidden: true },
};

export const FAULT_IDS = Object.keys(FAULTS);

// What a nosy relative might have knocked loose, added on top of the real fault.
export const MEDDLE_FAULTS = ['cpuPower', 'frontPanel', 'sataCable', 'ramLoose'];
