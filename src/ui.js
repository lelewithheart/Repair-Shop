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
