// Characters as text rasters, composed from a head and a body and cached per look.
const HEADS = {
    short: [
        '....HHHHHH....',
        '...HHHHHHHH...',
        '...HHFFFFHH...',
        '...FFEFFEFF...',
        '...FFFFFFFF...',
        '...FFFMMFFF...',
        '....FFFFFF....',
        '.....FFFF.....',
    ],
    long: [
        '....HHHHHH....',
        '...HHHHHHHH...',
        '..HHHFFFFHHH..',
        '..HHFEFFEFHH..',
        '..HHFFFFFFHH..',
        '..HHFFMMFFHH..',
        '..HHHFFFFHHH..',
        '..HHH.FF.HHH..',
    ],
    bald: [
        '..............',
        '....FFFFFF....',
        '...FFFFFFFF...',
        '...HFEFFEFH...',
        '...FFFFFFFF...',
        '...FFFMMFFF...',
        '....FFFFFF....',
        '.....FFFF.....',
    ],
    bun: [
        '.....HHHH.....',
        '....HHHHHH....',
        '...HHHHHHHH...',
        '...HFEFFEFH...',
        '...FFFFFFFF...',
        '...FFFMMFFF...',
        '....FFFFFF....',
        '.....FFFF.....',
    ],
    cap: [
        '..............',
        '....HHHHHH....',
        '...HHHHHHHHHH.',
        '...FFEFFEFF...',
        '...FFFFFFFF...',
        '...FFFMMFFF...',
        '....FFFFFF....',
        '.....FFFF.....',
    ],
};

const BODY = [
    '...TTTCCTTT...',
    '..TTTTCCTTTT..',
    '..TTTTCCTTTT..',
    '..TTTTCCTTTT..',
    '..SSTTCCTTSS..',
    '..SS.TCCT.SS..',
    '...PPPPPPPP...',
    '...PPPPPPPP...',
];

const LEGS = [
    ['...PPP..PPP...', '...PPP..PPP...', '...PPP..PPP...', '...BBB..BBB...'],
    ['...PPP..PPP...', '..PPP....PPP..', '..PPP....BBB..', '..BBB.........'],
    ['...PPP..PPP...', '..PPP....PPP..', '..BBB....PPP..', '.........BBB..'],
];

export const CHAR_W = 14;
export const CHAR_H = 28;

const cache = new Map();

function paintRaster(rows, colors) {
    const canvas = document.createElement('canvas');
    canvas.width = rows[0].length;
    canvas.height = rows.length;
    const ctx = canvas.getContext('2d');
    rows.forEach((row, y) => {
        [...row].forEach((ch, x) => {
            if (ch !== '.' && colors[ch]) {
                ctx.fillStyle = colors[ch];
                ctx.fillRect(x, y, 1, 1);
            }
        });
    });
    return canvas;
}

function colorsFor(look, back) {
    const skin = look.skin;
    return {
        H: look.hairColor,
        F: back ? look.hairColor : skin,
        E: back ? look.hairColor : '#2a2230',
        M: back ? look.hairColor : '#a8604f',
        S: skin,
        T: look.shirt,
        C: look.tie ?? look.apron ?? look.shirt,
        P: look.pants,
        B: '#262230',
    };
}

export function characterSprite(look, frame = 0, back = false) {
    const key = `${JSON.stringify(look)}:${frame}:${back}`;
    if (!cache.has(key)) {
        cache.set(key, paintRaster([...HEADS[look.hair], ...BODY, ...LEGS[frame]], colorsFor(look, back)));
    }
    return cache.get(key);
}

export const PLAYER_LOOK = { hair: 'short', hairColor: '#2f2a3a', shirt: '#5b8fb9', pants: '#37405a', skin: '#ecbd94', apron: '#3d4f5f' };
