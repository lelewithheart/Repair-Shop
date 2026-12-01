// Entry point: canvas scaling, input and the frame loop.
import { G, loadProfile } from './game.js';
import { W, H, ui, beginFrame, endFrame } from './ui.js';
import { toggleMute } from './audio.js';
import { drawTitle } from './scenes/title.js';
import { drawShop, updateShop } from './scenes/shop.js';
import { drawDayEnd, drawWeekEnd } from './scenes/dayend.js';
import { drawMorning } from './scenes/morning.js';
import { drawDifficulty } from './scenes/difficulty.js';
import { togglePause, menuButtonClicked, drawMenuButton, drawPause } from './scenes/pause.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;
ui.ctx = ctx;

function resize() {
    const fit = Math.min(window.innerWidth / W, window.innerHeight / H);
    const scale = fit >= 1 ? Math.floor(fit) : fit;
    canvas.style.width = `${W * scale}px`;
    canvas.style.height = `${H * scale}px`;
}

function pointer(event) {
    const box = canvas.getBoundingClientRect();
    ui.x = ((event.clientX - box.left) / box.width) * W;
    ui.y = ((event.clientY - box.top) / box.height) * H;
}

window.addEventListener('resize', resize);
canvas.addEventListener('pointermove', pointer);
canvas.addEventListener('pointerdown', (event) => {
    pointer(event);
    ui.clicked = true;
    ui.pointerDown = true;
});
['pointerup', 'pointercancel', 'blur'].forEach((name) => window.addEventListener(name, () => { ui.pointerDown = false; }));
window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyM') toggleMute();
    if (event.code !== 'Escape') return;
    if (G.menu) G.menu = null;
    else togglePause();
});

let last = performance.now();
function step(dt) {
    beginFrame();
    menuButtonClicked();
    // While paused the scene is still drawn, but it gets no clicks and no time.
    const click = ui.clicked;
    if (G.paused) ui.clicked = false;
    if (G.scene === 'title') drawTitle();
    if (G.scene === 'shop') {
        if (!G.paused) updateShop(dt);
        drawShop(dt);
    }
    if (G.scene === 'difficulty') drawDifficulty();
    if (G.scene === 'morning') drawMorning();
    if (G.scene === 'dayend') drawDayEnd();
    if (G.scene === 'weekend') drawWeekEnd();
    drawMenuButton();
    if (G.paused) {
        ui.clicked = click;
        drawPause();
    }
    endFrame(canvas);
}

function frame(now) {
    step(Math.min((now - last) / 1000, 0.05));
    last = now;
    requestAnimationFrame(frame);
}

if (location.hash === '#debug') {
    window.repairDebug = G;
    window.repairStep = step;
}
loadProfile();
resize();
requestAnimationFrame(frame);
