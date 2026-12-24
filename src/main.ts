import './style.css';
import { GameEngine } from './engine/GameEngine';
import { preloadGameAssets } from './graphics/assets';
import { UIManager } from './ui/UIManager';

preloadGameAssets();

const appRoot = document.querySelector<HTMLElement>('#app');
if (!appRoot) {
  throw new Error('Missing #app root element');
}

let ui: UIManager;
const engine = new GameEngine(() => {
  if (ui) ui.renderAll();
});

ui = new UIManager(appRoot, engine);
const ctx = ui.canvas.getContext('2d')!;
ctx.imageSmoothingEnabled = true;
ctx.imageSmoothingQuality = 'high';

window.addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    if (document.activeElement?.tagName !== 'INPUT') {
      e.preventDefault();
    }
  }
  if (document.activeElement?.tagName === 'INPUT') return;

  engine.setKey(e.code, true);

  if (engine.mode === 'battle') {
    if (e.code === 'KeyQ') {
      e.preventDefault();
      engine.battleActionBasic();
    } else if (e.code === 'KeyW') {
      e.preventDefault();
      ui.toggleBattleSubmenu('skills');
    } else if (e.code === 'KeyE') {
      e.preventDefault();
      ui.toggleBattleSubmenu('items');
    } else if (e.code === 'KeyD') {
      e.preventDefault();
      engine.battleActionGuard();
    } else if (e.code === 'Tab') {
      e.preventDefault();
      engine.cycleBattleTargetAction();
    } else if (e.code === 'Escape') {
      ui.closeBattleSubmenu();
    }
    return;
  }

  if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') {
    engine.handleActionKey();
  } else if (e.code === 'KeyM' && engine.mode === 'explore') {
    engine.toggleRideMount();
  } else if (e.code === 'Escape') {
    engine.closeModalToExplore();
  }
});

window.addEventListener('keyup', (e) => {
  engine.setKey(e.code, false);
});

window.addEventListener('blur', () => {
  ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].forEach(
    (k) => engine.setKey(k, false)
  );
  engine.setDpad(null);
});

let lastTs = performance.now();
let totalSec = 0;
function loop(ts: number): void {
  requestAnimationFrame(loop);
  const dt = Math.max(0, Math.min(0.05, (ts - lastTs) / 1000));
  lastTs = ts;
  totalSec += dt;

  engine.update(dt);
  engine.render(ctx);
  ui.updateToast();
  ui.updatePreviews(totalSec);
}

requestAnimationFrame(loop);
