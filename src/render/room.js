// The shop interior, drawn from rectangles in a fixed palette.
import { rect, text, ui } from '../ui.js';

const P = {
    wall: '#46566b',
    wallDark: '#3b4a5d',
    trim: '#2d3647',
    floorA: '#6f5a4b',
    floorB: '#665244',
    wood: '#8b6340',
    woodDark: '#6b4a2f',
    woodLight: '#a97c52',
    steel: '#9aa3ad',
    steelDark: '#6c7580',
    case: '#2a2b34',
    caseLight: '#3e404c',
    mat: '#2f7a64',
};

function wall() {
    rect(0, 16, 480, 112, P.wall);
    for (let x = 0; x < 480; x += 24) rect(x, 16, 1, 96, P.wallDark);
    rect(0, 112, 480, 16, P.wallDark);
    rect(0, 112, 480, 1, P.trim);
    rect(0, 127, 480, 1, P.trim);
}

function floor() {
    for (let y = 128; y < 258; y += 13) {
        for (let x = 0; x < 480; x += 26) {
            rect(x, y, 26, 13, ((x / 26 + (y - 128) / 13) % 2 === 0) ? P.floorA : P.floorB);
        }
    }
}

function door() {
    rect(8, 42, 46, 86, P.trim);
    rect(11, 45, 40, 83, P.wood);
    rect(15, 50, 32, 34, '#a8d4e6');
    rect(15, 50, 32, 3, '#d5edf5');
    rect(19, 88, 24, 9, '#f2e6c9');
    text('OPEN', 20, 89, '#3f7d4f');
    rect(44, 102, 3, 6, '#e2c26b');
}

function windowPane() {
    rect(68, 38, 74, 52, P.trim);
    rect(71, 41, 68, 46, '#a8d4e6');
    rect(71, 66, 68, 21, '#8fae7a');
    rect(84, 52, 14, 22, '#c98a6b');
    rect(87, 56, 3, 4, '#f2e6c9');
    rect(92, 56, 3, 4, '#f2e6c9');
    rect(112, 58, 18, 16, '#b7a086');
    rect(104, 41, 1, 46, P.trim);
    rect(71, 63, 68, 1, P.trim);
    rect(66, 90, 78, 3, P.woodLight);
}

function poster() {
    rect(158, 30, 46, 52, '#f2e6c9');
    rect(162, 34, 38, 28, '#c0483f');
    text('IS IT', 166, 37, '#f2e6c9');
    text('ON?', 172, 49, '#f2e6c9');
    rect(164, 67, 34, 2, '#2c2733');
    rect(164, 72, 26, 2, '#2c2733');
}

function wallClock() {
    rect(356, 26, 18, 18, P.trim);
    rect(358, 28, 14, 14, '#f2e6c9');
    rect(365, 30, 1, 5, '#2c2733');
    rect(365, 35, 4, 1, '#2c2733');
}

function bench(hasJob) {
    rect(222, 118, 128, 6, P.woodLight);
    rect(222, 124, 128, 4, P.woodDark);
    rect(228, 128, 6, 36, P.woodDark);
    rect(338, 128, 6, 36, P.woodDark);
    rect(234, 138, 104, 3, P.woodDark);
    rect(230, 114, 112, 4, P.mat);

    rect(306, 72, 3, 44, P.steelDark);
    rect(306, 72, 24, 3, P.steelDark);
    rect(322, 75, 14, 7, '#e2c26b');
    rect(324, 82, 10, 2, '#fff2b8');

    rect(232, 108, 14, 6, '#c0483f');
    rect(236, 104, 6, 4, P.steel);
    rect(250, 111, 16, 3, P.steel);
    rect(268, 110, 3, 4, '#e2c26b');

    if (hasJob) {
        rect(276, 80, 26, 34, P.case);
        rect(278, 82, 22, 30, P.caseLight);
        rect(280, 84, 18, 3, P.case);
        rect(280, 90, 18, 3, P.case);
        rect(294, 104, 3, 3, ui.blink ? '#86d67a' : P.case);
    }
}

function shelf() {
    rect(368, 44, 96, 84, P.woodDark);
    rect(371, 47, 90, 78, '#3a2c22');
    [70, 96, 122].forEach((y) => rect(369, y, 94, 3, P.woodLight));
    const boxes = [
        [375, 56, 16, 14, '#5b8fb9'], [393, 52, 14, 18, '#c0483f'], [411, 58, 20, 12, '#e0a23c'], [435, 54, 18, 16, '#8a5a9e'],
        [375, 80, 26, 16, '#3f7d6b'], [404, 84, 12, 12, '#d8d4cc'], [419, 78, 15, 18, '#6c7580'], [437, 82, 19, 14, '#c98a6b'],
        [376, 106, 14, 16, '#8a5a9e'], [393, 110, 24, 12, '#e0a23c'], [420, 104, 16, 18, '#5b8fb9'], [439, 108, 17, 14, '#c0483f'],
    ];
    boxes.forEach(([x, y, w, h, c]) => {
        rect(x, y, w, h, c);
        rect(x, y, w, 1, '#ffffff33');
        rect(x + 3, y + 5, Math.max(4, w - 6), 2, '#00000033');
    });
    rect(368, 128, 96, 34, P.woodDark);
    rect(372, 132, 88, 26, '#3a2c22');
    rect(388, 132, 1, 26, P.woodDark);
}

function plant() {
    rect(206, 150, 14, 12, '#b0603f');
    rect(209, 134, 3, 16, '#3f7d4f');
    rect(214, 128, 3, 22, '#4f9460');
    rect(204, 138, 8, 3, '#3f7d4f');
    rect(214, 134, 9, 3, '#4f9460');
}

function coffee() {
    rect(158, 106, 34, 22, P.trim);
    rect(160, 104, 30, 3, P.woodLight);
    rect(164, 88, 20, 16, '#c0483f');
    rect(167, 92, 14, 5, '#2c2733');
    rect(171, 98, 6, 6, '#f2e6c9');
}

export function drawRoomBack(hasJob) {
    wall();
    floor();
    door();
    windowPane();
    poster();
    wallClock();
    coffee();
    shelf();
    plant();
    bench(hasJob);
    rect(82, 128, 72, 66, '#00000018');
}

// Drawn after the player, so the counter hides the legs of whoever stands behind it.
export function drawCounter() {
    rect(64, 182, 112, 7, P.woodLight);
    rect(64, 189, 112, 24, P.wood);
    rect(64, 212, 112, 2, P.woodDark);
    for (let x = 72; x < 170; x += 16) rect(x, 192, 2, 19, P.woodDark);

    rect(148, 170, 20, 12, P.steelDark);
    rect(150, 172, 16, 5, '#86d67a');
    rect(146, 178, 24, 4, P.trim);
    rect(70, 176, 14, 6, '#f2e6c9');
    rect(72, 174, 10, 2, '#f2e6c9');
}
