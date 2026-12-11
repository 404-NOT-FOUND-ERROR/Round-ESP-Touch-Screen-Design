import { dialLabel, scaleDevices, screens } from './components.js';
import { galleryMarkup, mountSource, singleMarkup } from './gallery.js';
import { english, languageLink, localizedMarkup, previewLink, tr } from './locale.js';
import { mountDial } from './pages.js';

const root = document.querySelector('#app');
const requested = new URLSearchParams(location.search).get('screen');
const screen = Object.hasOwn(screens, requested) ? requested : null;
const order = Object.keys(screens);

document.documentElement.lang = english ? 'en' : 'zh-CN';
root.innerHTML = localizedMarkup(screen ? singleMarkup(screen) : galleryMarkup());
document.title = screen ? `${tr(screens[screen].name)} · ${tr('桌宠圆屏')}` : tr('桌宠圆屏设计规范');
scaleDevices(root);
let unmount;
for (const dial of root.querySelectorAll('.dial[data-screen]')) {
  const dispose = mountDial(dial);
  if (screen) unmount = dispose;
}
mountSource(root);

function switchScreen(dial, direction, keyboard = false) {
  if (dial.hasAttribute('data-gesture-locked')) return;
  const index = order.indexOf(dial.dataset.screen);
  const next = order[(index + direction + order.length) % order.length];
  const target = previewLink(next);
  if (!screen) {
    location.assign(target);
    return;
  }
  try {
    history.replaceState(null, '', target);
  } catch {
    // Local file URLs can prohibit query changes through the history API.
    location.replace(target);
    return;
  }
  unmount();
  dial.dataset.screen = next;
  dial.dataset.theme = screens[next].theme ?? next;
  dial.setAttribute('aria-label', dialLabel(next));
  root.querySelector('.device-workbench').setAttribute('aria-label', english ? `${tr(screens[next].name)} preview` : `${screens[next].name}预览`);
  root.querySelector('[data-shell-simulator]').hidden = next !== 'shell';
  root.querySelector('.language-control').href = languageLink();
  document.title = `${tr(screens[next].name)} · ${tr('桌宠圆屏')}`;
  unmount = mountDial(dial, { direction });
  if (keyboard) dial.focus({ preventScroll: true });
}

window.addEventListener('hashchange', () => {
  root.querySelector('.language-control').href = languageLink();
});

let gesture;
let suppressClick = false;
root.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  suppressClick = false;
  if (event.defaultPrevented || event.target.closest('[data-time-ring]')) return;
  const dial = event.target.closest('.dial[data-screen]');
  if (!dial) return;
  const button = event.pointerType === 'touch' ? event.target.closest('button:not(:disabled)') : null;
  gesture = { dial, button, id: event.pointerId, x: event.clientX, y: event.clientY };
});
root.addEventListener('pointermove', event => {
  if (gesture?.id !== event.pointerId || gesture.captured || gesture.dial.matches('[data-gesture-locked], [data-tuning]')) return;
  const dx = Math.abs(event.clientX - gesture.x);
  const dy = Math.abs(event.clientY - gesture.y);
  if (dx < 12 || dx <= 1.4 * dy) return;
  gesture.captured = true;
  root.setPointerCapture(event.pointerId);
});
root.addEventListener('pointerup', event => {
  if (gesture?.id !== event.pointerId) return;
  const { dial, button, x, y, captured } = gesture;
  gesture = undefined;
  const dx = event.clientX - x;
  const dy = event.clientY - y;
  if (event.defaultPrevented) {
    suppressClick = true;
    return;
  }
  suppressClick = Boolean(captured || button);
  if (!dial.hasAttribute('data-gesture-locked') && Math.abs(dx) >= Math.max(28, dial.getBoundingClientRect().width * .12) && Math.abs(dx) > 1.4 * Math.abs(dy)) {
    suppressClick = true;
    switchScreen(dial, dx < 0 ? 1 : -1);
  } else if (!captured && button && Math.hypot(dx, dy) < 10 && button.contains(document.elementFromPoint(event.clientX, event.clientY))) {
    // Dispatch once on touch release. The subsequent compatibility click is suppressed.
    button.click();
  }
});
root.addEventListener('pointercancel', () => { gesture = undefined; });
root.addEventListener('click', event => {
  if (!suppressClick || event.detail === 0) return;
  suppressClick = false;
  event.stopImmediatePropagation();
  event.preventDefault();
}, { capture: true });
root.addEventListener('keydown', event => {
  if (event.defaultPrevented) return;
  const dial = event.target.closest('.dial[data-screen]');
  if (!dial || dial.hasAttribute('data-gesture-locked') || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  switchScreen(dial, event.key === 'ArrowRight' ? 1 : -1, true);
});
