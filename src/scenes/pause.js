// The pause menu: Esc or the MENU button. Leads back to the main menu.
import { S } from '../data/strings.en.js';
import { G, goToMainMenu, hasSave } from '../game.js';
import { isMuted, toggleMute } from '../audio.js';
import { C, H, W, ui, rect, centered, panel, paragraph, button, discordButton } from '../ui.js';

const PAUSE_SCENES = new Set(['shop', 'morning', 'dayend']);
const MENU_BUTTON = { x: 444, y: 2, w: 34, h: 12 };

export const canPause = () => PAUSE_SCENES.has(G.scene) && !G.mini;

export function togglePause() {
    if (!canPause() && !G.paused) return;
    G.paused = !G.paused;
    G.leaveAsked = false;
}

// Checked before the scene draws, because open panels swallow every click.
export function menuButtonClicked() {
    if (!canPause() || G.paused) return false;
    const { x, y, w, h } = MENU_BUTTON;
    const hit = ui.clicked && ui.x >= x && ui.x < x + w && ui.y >= y && ui.y < y + h;
    if (hit) {
        ui.clicked = false;
        togglePause();
    }
    return hit;
}

export function drawMenuButton() {
    if (!canPause() || G.paused) return;
    const { x, y, w, h } = MENU_BUTTON;
    const hover = ui.x >= x && ui.x < x + w && ui.y >= y && ui.y < y + h;
    if (hover) ui.hot = true;
    rect(x, y, w, h, hover ? C.buttonHot : C.button);
    centered(S.pause.button, x + w / 2, y + 2, C.text);
}

function warning() {
    if (G.scene === 'morning') return S.pause.saved;
    return hasSave() ? S.pause.lost : S.pause.unsaved;
}

export function drawPause() {
    rect(0, 0, W, H, '#14121ccc');
    const x = 150;
    const y = 60;
    const width = 180;
    panel(x, y, width, 150);
    centered(S.pause.title, W / 2, y + 8, C.gold);
    if (button(x + 20, y + 26, width - 40, 18, S.pause.resume, { align: 'center', color: C.good })) togglePause();
    const sound = isMuted() ? S.pause.soundOff : S.pause.soundOn;
    if (button(x + 20, y + 50, width - 40, 18, sound, { align: 'center' })) toggleMute();
    const label = G.leaveAsked ? S.pause.confirm : S.pause.menu;
    if (button(x + 20, y + 74, width - 40, 18, label, { align: 'center', color: G.leaveAsked ? C.bad : C.text })) {
        if (G.leaveAsked) goToMainMenu();
        else G.leaveAsked = true;
    }
    if (G.leaveAsked) paragraph(warning(), x + 12, y + 100, width - 24, C.gold);
    else discordButton(x + 20, y + 112, width - 40, 18);
    ui.clicked = false;
}
