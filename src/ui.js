// Immediate-mode drawing and buttons on the 480x270 canvas.
import { drawText, textWidth, wrap, LINE_H } from './render/font.js';
import { play } from './audio.js';

export const W = 480;
export const H = 270;

export const C = {
    ink: '#14121c',
    panel: '#25222f',
    panelEdge: '#4a4560',
    paper: '#ece3cf',
    paperInk: '#2c2733',
    text: '#ece7da',
    dim: '#a39db3',
    gold: '#f2c14e',
    good: '#86d67a',
    bad: '#ff7a6b',
    button: '#3a3650',
    buttonHot: '#57507a',
    buttonOff: '#2c2938',
};

export const ui = { ctx: null, x: -1, y: -1, clicked: false, hot: false };

export function beginFrame() {
    ui.hot = false;
}

export function endFrame(canvas) {
    canvas.style.cursor = ui.hot ? 'pointer' : 'default';
    ui.clicked = false;
}

export function rect(x, y, w, h, color) {
    ui.ctx.fillStyle = color;
    ui.ctx.fillRect(x, y, w, h);
}

export const text = (value, x, y, color = C.text) => drawText(ui.ctx, value, x, y, color);

export function centered(value, cx, y, color = C.text) {
    text(value, Math.round(cx - textWidth(value) / 2), y, color);
}

export function paragraph(value, x, y, width, color = C.text) {
    const lines = wrap(value, width);
    lines.forEach((l, i) => text(l, x, y + i * LINE_H, color));
    return lines.length * LINE_H;
}

export function panel(x, y, w, h) {
    rect(x - 1, y - 1, w + 2, h + 2, C.ink);
    rect(x, y, w, h, C.panelEdge);
    rect(x + 1, y + 1, w - 2, h - 2, C.panel);
}

export const over = (x, y, w, h) => ui.x >= x && ui.x < x + w && ui.y >= y && ui.y < y + h;

export function clickedIn(x, y, w, h) {
    const inside = over(x, y, w, h);
    if (inside) ui.hot = true;
    return inside && ui.clicked;
}

// Returns true on the frame the button is clicked.
export function button(x, y, w, h, label, options = {}) {
    const { disabled = false, right = '', color = C.text, rightColor = C.dim, sound = 'click', align = 'left' } = options;
    const hover = !disabled && over(x, y, w, h);
    if (hover) ui.hot = true;
    rect(x, y, w, h, disabled ? C.buttonOff : hover ? C.buttonHot : C.button);
    const ty = y + Math.floor((h - 8) / 2) + 1;
    if (align === 'center') centered(label, x + w / 2, ty, disabled ? C.dim : color);
    else text(label, x + 4, ty, disabled ? C.dim : color);
    if (right) text(right, x + w - 4 - textWidth(right), ty, disabled ? C.dim : rightColor);
    if (hover && ui.clicked) {
        ui.clicked = false;
        if (sound) play(sound);
        return true;
    }
    return false;
}

// Blocks clicks from reaching whatever is behind a modal panel.
export function swallowClick() {
    ui.clicked = false;
}

// Glitchwerk community Discord: title screen and pause menu.
export const DISCORD_URL = 'https://discord.gg/MHUwd22Ccr';
const DISCORD_LOGO = typeof Path2D === 'function' ? new Path2D('M107.7 8.07A105.15 105.15 0 0 0 81.47 0a72.06 72.06 0 0 0-3.36 6.83 97.68 97.68 0 0 0-29.11 0A72.37 72.37 0 0 0 45.64 0a105.89 105.89 0 0 0-26.25 8.09C2.79 32.65-1.71 56.6.54 80.21a105.73 105.73 0 0 0 32.17 16.15 77.7 77.7 0 0 0 6.89-11.11 68.42 68.42 0 0 1-10.85-5.18c.91-.66 1.8-1.34 2.66-2a75.57 75.57 0 0 0 64.32 0c.87.71 1.76 1.39 2.66 2a68.68 68.68 0 0 1-10.87 5.19 77 77 0 0 0 6.89 11.1 105.25 105.25 0 0 0 32.19-16.14c2.64-27.38-4.51-51.11-18.9-72.15ZM42.45 65.69C36.18 65.69 31 60 31 53s5-12.74 11.43-12.74S54 46 53.89 53s-5.05 12.69-11.44 12.69Zm42.24 0C78.41 65.69 73.25 60 73.25 53s5-12.74 11.44-12.74S96.23 46 96.12 53s-5.04 12.69-11.43 12.69Z') : null;

// Blurple button with the Discord logo. Opens the invite in a new tab; if the
// browser blocks that, the label shows the link instead.
let discordBlocked = false;
export function discordButton(x, y, w, h, label = 'JOIN THE DISCORD') {
    const hover = over(x, y, w, h);
    if (hover) ui.hot = true;
    rect(x - 1, y - 1, w + 2, h + 2, C.ink);
    rect(x, y, w, h, hover ? '#8b93ff' : '#7983f5');
    rect(x + 1, y + 1, w - 2, h - 2, hover ? '#6773ff' : '#5865f2');
    const shown = discordBlocked ? 'discord.gg/MHUwd22Ccr' : label;
    const logo = h - 8;
    const total = (DISCORD_LOGO ? logo + 5 : 0) + textWidth(shown);
    let tx = Math.round(x + (w - total) / 2);
    if (DISCORD_LOGO) {
        const s = logo / 96.36;
        ui.ctx.save();
        ui.ctx.translate(tx, y + 4);
        ui.ctx.scale(s, s);
        ui.ctx.fillStyle = '#ffffff';
        ui.ctx.fill(DISCORD_LOGO);
        ui.ctx.restore();
        tx += Math.round(127.14 * s) + 5;
    }
    text(shown, tx, y + Math.floor((h - 8) / 2) + 1, '#ffffff');
    if (hover && ui.clicked) {
        ui.clicked = false;
        play('click');
        const win = window.open(DISCORD_URL, '_blank');
        if (win) win.opener = null;
        else discordBlocked = true;
        return true;
    }
    return false;
}
