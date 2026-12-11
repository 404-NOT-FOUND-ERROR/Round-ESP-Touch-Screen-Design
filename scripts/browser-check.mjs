import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const evidence = new URL('deliverables/evidence/', root);
const shots = new URL('screenshots/', evidence);
const base = 'http://127.0.0.1:4319/';
const playwrightPath = process.env.ESP_PLAYWRIGHT;
const { chromium } = await import(playwrightPath ? pathToFileURL(playwrightPath) : 'playwright');
await mkdir(shots, { recursive: true });
const server = spawn(process.execPath, ['scripts/serve.mjs'], { cwd: root, env: { ...process.env, ESP_PREVIEW_PORT: '4319' }, stdio: 'pipe' });
const browser = await chromium.launch({ executablePath: process.env.ESP_CHROMIUM });
const errors = [];
const results = [];

async function shot(page, name) {
  await page.screenshot({ path: fileURLToPath(new URL(`${name}.png`, shots)), animations: 'disabled', fullPage: true });
}

async function geometry(page) {
  const outcome = await page.locator('.dial[data-screen]').evaluateAll(dials => {
    const problems = [];
    let count = 0;
    let maxRadius = 0;
    for (const dial of dials) {
      const bounds = dial.getBoundingClientRect();
      const scale = bounds.width / 360;
      const controls = [...dial.querySelectorAll('button, input, a, .dial-title, .dial-readout, .dial-status, .memo-count, .dial-caption, output, .shell-figure, .shell-greeting, .shell-confidence, .shell-live, .shell-readings')];
      const hitRects = [];
      for (const el of controls) {
        const rect = el.getBoundingClientRect();
        const scroll = el.closest('.memo-scroll')?.getBoundingClientRect();
        if (!rect.width || !rect.height) continue;
        if (scroll && (rect.bottom <= scroll.top || rect.top >= scroll.bottom)) continue;
        const interactive = el.matches('button, input, a');
        const point = el.matches('.alarm-point');
        const focused = el.matches(':focus-visible') && interactive;
        const outlinePadding = focused ? Math.max(0, (parseFloat(getComputedStyle(el).outlineOffset) || 0) + (parseFloat(getComputedStyle(el).outlineWidth) || 0)) : 0;
        if (interactive) {
          count++;
          hitRects.push({ rect, point });
          if (rect.width / scale < 47.98 || rect.height / scale < 47.98) problems.push(`${el.outerHTML.slice(0, 80)} has a small hit area`);
        }
        const xs = [(rect.left - bounds.left) / scale - 180 - outlinePadding, (rect.right - bounds.left) / scale - 180 + outlinePadding];
        const ys = [(Math.max(rect.top, scroll?.top ?? rect.top) - bounds.top) / scale - 180 - outlinePadding, (Math.min(rect.bottom, scroll?.bottom ?? rect.bottom) - bounds.top) / scale - 180 + outlinePadding];
        const radius = point ? Math.hypot((xs[0] + xs[1]) / 2, (ys[0] + ys[1]) / 2) + rect.width / (2 * scale)
          : Math.max(...xs.flatMap(x => ys.map(y => Math.hypot(x, y))));
        maxRadius = Math.max(radius, maxRadius);
        if (radius > 172.03) problems.push(`${el.outerHTML.slice(0, 95)} radius ${radius.toFixed(2)}`);
      }
      for (const [index, { rect: first, point }] of hitRects.entries()) {
        for (const { rect: other, point: otherPoint } of hitRects.slice(index + 1)) {
          if (point || otherPoint) {
            const [circle, target] = point ? [first, other] : [other, first];
            const x = circle.x + circle.width / 2;
            const y = circle.y + circle.height / 2;
            const dx = point && otherPoint ? x - (target.x + target.width / 2) : Math.max(target.left - x, x - target.right, 0);
            const dy = point && otherPoint ? y - (target.y + target.height / 2) : Math.max(target.top - y, y - target.bottom, 0);
            if (Math.hypot(dx, dy) < (circle.width + (point && otherPoint ? target.width : 0)) / 2 - .1) problems.push('Overlapping alarm hit areas');
            continue;
          }
          if (Math.min(first.right, other.right) - Math.max(first.left, other.left) > .1 &&
              Math.min(first.bottom, other.bottom) - Math.max(first.top, other.top) > .1) problems.push('Overlapping hit areas');
        }
      }
      if (dial.dataset.screen === 'shell') {
        const sections = [...dial.querySelectorAll('.dial-title, .shell-figure, .shell-greeting, .shell-confidence, .shell-live, .shell-readings, .actions')]
          .map(element => element.getBoundingClientRect());
        if (sections.some((rect, index) => index && rect.top < sections[index - 1].bottom - .1)) problems.push('Overlapping shell sections');
      }
    }
    return { problems, count, maxRadius };
  });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'No horizontal overflow');
  assert.deepEqual(outcome.problems, []);
  results.push(`${new URL(page.url()).search || 'Gallery'} ${page.viewportSize().width}px: ${outcome.count} hit areas, max radius ${outcome.maxRadius.toFixed(2)}px`);
}

try {
  await new Promise((resolve, reject) => {
    server.stdout.once('data', resolve);
    server.once('error', reject);
    server.once('exit', code => reject(new Error(`Preview server exited (${code})`)));
  });
  const context = await browser.newContext({ viewport: { width: 1360, height: 960 }, hasTouch: true, reducedMotion: 'reduce', acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage();
  page.on('pageerror', error => errors.push(error.message));
  await page.clock.install({ time: new Date(2026, 11, 9, 6, 40, 0) });
  const design = await readFile(new URL('DESIGN.md', root), 'utf8');
  const toolGuide = await readFile(new URL('TOOLS.md', root), 'utf8');
  await page.goto(base);
  await page.locator('.spec-source pre').waitFor();
  assert.equal(await page.locator('[data-screen="memo"] .memo-row').count(), 8);
  assert.equal(await page.locator('[data-screen="alarm"] .alarm-point').count(), 2);
  await page.waitForFunction(() => document.querySelector('.spec-source pre').textContent.startsWith('---'));
  assert.equal(await page.locator('.spec-source pre').textContent(), design);
  await geometry(page);
  await shot(page, 'gallery-desktop');
  const preview = page.locator('.palette-dial');
  const paletteChoices = page.locator('[data-preview-theme]');
  assert.equal(await paletteChoices.count(), 10);
  const accents = new Set();
  for (const choice of await paletteChoices.all()) {
    await choice.tap();
    const theme = await choice.getAttribute('data-preview-theme');
    assert.equal(await preview.getAttribute('data-theme'), theme);
    assert.equal(await page.locator('.palette-option[aria-pressed="true"]').count(), 1);
    const colors = await preview.evaluate(el => ['--accent', '--edge', '--glow'].map(name => getComputedStyle(el).getPropertyValue(name).trim()));
    assert.ok(colors.every(color => /^#[\da-f]{6}$/i.test(color)));
    assert.ok(design.includes('`' + theme + '` | ' + colors.join(' | ')));
    accents.add(colors[0]);
  }
  assert.equal(accents.size, 10);
  await page.getByRole('button', { name: '潮青 形象工作台' }).focus();
  await page.keyboard.press('Enter');
  assert.equal(await preview.getAttribute('data-theme'), 'teal');
  await page.locator('.palette-board').screenshot({ path: fileURLToPath(new URL('palette-active.png', shots)) });
  await page.locator('.catalog-nav a[href="#components"]').click();
  assert.equal(new URL(page.url()).hash, '#components');
  await page.locator('.component-demo').getByRole('button', { name: '休息' }).click();
  assert.equal(await page.locator('.component-demo').getByRole('button', { name: '休息' }).getAttribute('aria-pressed'), 'true');
  await page.getByRole('button', { name: '复制' }).click();
  assert.equal((await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r\n', '\n'), design.replaceAll('\r\n', '\n'));
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('.spec-controls a').click()]);
  assert.equal(download.suggestedFilename(), 'DESIGN.md');
  assert.equal(await readFile(await download.path(), 'utf8'), design);
  await page.getByRole('button', { name: '工具规范', exact: true }).click();
  assert.equal(await page.locator('.spec-source pre').textContent(), toolGuide);
  await page.getByRole('button', { name: '复制', exact: true }).click();
  assert.equal((await page.evaluate(() => navigator.clipboard.readText())).replaceAll('\r\n', '\n'), toolGuide.replaceAll('\r\n', '\n'));
  const [toolDownload] = await Promise.all([page.waitForEvent('download'), page.locator('.spec-controls a').click()]);
  assert.equal(toolDownload.suggestedFilename(), 'TOOLS.md');
  assert.equal(await readFile(await toolDownload.path(), 'utf8'), toolGuide);
  await page.setViewportSize({ width: 360, height: 834 });
  await page.goto(base);
  await geometry(page);
  await shot(page, 'gallery-narrow');
  await page.getByRole('button', { name: '暮玫 可选配色' }).tap();
  assert.equal(await preview.getAttribute('data-theme'), 'rose');

  const open = async (screen, width, height) => {
    await page.setViewportSize({ width, height });
    await page.goto(`${base}?screen=${screen}`);
    await page.locator('.dial-title').waitFor();
  };
  async function assertSharedLayout() {
    const layout = await page.locator('.dial').evaluate(dial => {
      const bounds = dial.getBoundingClientRect();
      const scale = bounds.width / 360;
      const box = element => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return [x - bounds.x, y - bounds.y, width, height].map(value => Math.round(value / scale * 10) / 10);
      };
      const one = selector => dial.querySelector(selector) && box(dial.querySelector(selector));
      const all = selector => [...dial.querySelectorAll(selector)].map(box);
      const digit = dial.querySelector('.time-digits');
      const colon = dial.querySelector('.time-colon');
      const font = element => {
        if (!element) return null;
        const style = getComputedStyle(element);
        return [style.fontSize, style.fontWeight, style.lineHeight, style.fontVariantNumeric, style.letterSpacing];
      };
      return {
        screen: dial.dataset.screen,
        compact: Boolean(dial.querySelector('.dial-title[data-compact]')),
        ringing: Boolean(dial.querySelector('.alarm-ringing')),
        title: one('.dial-title'),
        readout: one('.time-readout'),
        colonBox: one('.time-colon'),
        status: one('.time-status'),
        modes: all('.mode-row .pill'),
        actions: all('.actions button:not([hidden])'),
        shellView: dial.querySelector('.shell-confidence') ? 'live' : dial.querySelector('.shell-readings') ? 'archive' : 'home',
        fields: all('.clock-column'),
        digits: font(digit),
        colon: font(colon),
      };
    });
    const [titleX, titleY, titleWidth, titleHeight] = layout.title;
    assert.ok(Math.abs(titleX + titleWidth / 2 - 180) < .15);
    assert.equal(titleY, layout.compact ? 68 : 42);
    assert.equal(titleY + titleHeight, 88);
    if (layout.screen === 'shell') {
      const actions = {
        home: [[128, 272, 104, 48]],
        live: [[100, 260, 48, 48], [156, 260, 104, 48]],
        archive: [[128, 260, 104, 48]],
      };
      assert.deepEqual(layout.actions, actions[layout.shellView]);
    }
    if (!layout.readout) return;
    assert.deepEqual(layout.readout, [90, 102, 180, 76]);
    assert.deepEqual(layout.colonBox, [170, 104, 20, 72]);
    if (layout.status[3]) assert.deepEqual(layout.status, [72, 178, 216, 16]);
    assert.deepEqual(layout.digits, ['72px', '500', '72px', 'tabular-nums', '-5.4px']);
    assert.deepEqual(layout.colon, layout.digits);
    if (!layout.ringing) assert.deepEqual(layout.modes, [[96, 194, 80, 48], [184, 194, 80, 48]]);
    if (layout.ringing) assert.deepEqual(layout.actions, [[72, 242, 104, 48], [184, 242, 104, 48]]);
    else if (layout.screen === 'timer') {
      assert.deepEqual(layout.actions[0], [128, 242, 104, 48]);
      if (layout.actions[1]) assert.deepEqual(layout.actions[1], [240, 242, 48, 48]);
    } else {
      assert.deepEqual(layout.actions, [[134, 242, 92, 48]]);
      assert.deepEqual(layout.fields, [[90, 102, 80, 76], [190, 102, 80, 76]]);
    }
    results.push(`${layout.screen} ${page.viewportSize().width}px layout: readout ${layout.readout.join(', ')}; actions ${JSON.stringify(layout.actions)}`);
  }
  for (const screen of ['memo', 'timer', 'alarm', 'woodfish', 'shell']) {
    await open(screen, 1024, 768);
    await geometry(page);
    await assertSharedLayout();
    await open(screen, 360, 360);
    await geometry(page);
    await assertSharedLayout();
    assert.equal((await page.locator('.dial[data-screen]').boundingBox()).width, 360);
    assert.equal(await page.evaluate(() => document.documentElement.scrollHeight), 360);
    await shot(page, `${screen}-360`);
  }

  const button = name => page.getByRole('button', { name, exact: true });
  const readout = () => page.locator('.dial-readout').textContent();
  const alarmTime = async () => (await page.locator('[data-clock-value]').allTextContents()).join(':');
  const activeDial = page.locator('.dial[data-screen]');
  const touch = await context.newCDPSession(page);
  async function swipe(startX, endX, y, endY = y) {
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: startX, y }] });
    for (const fraction of [.25, .5, .75, 1]) {
      await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: startX + (endX - startX) * fraction, y: y + (endY - y) * fraction }] });
    }
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  async function turnRing(from, to) {
    const point = degrees => {
      const radians = degrees * Math.PI / 180;
      return { x: 180 + 163 * Math.sin(radians), y: 180 - 163 * Math.cos(radians) };
    };
    await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point(from)] });
    for (const fraction of [.25, .5, .75, 1]) {
      await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [point(from + (to - from) * fraction)] });
    }
    await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  }
  async function assertArc(seconds) {
    const halves = await activeDial.locator('.arc-amount').evaluateAll(paths => paths.map(path => ({
      offset: Number(path.getAttribute('stroke-dashoffset')),
      length: path.getTotalLength(),
      start: path.getPointAtLength(0).x,
      end: path.getPointAtLength(path.getTotalLength()).x,
    })));
    assert.equal(halves.length, 2);
    assert.ok(halves.every(half => Math.abs(half.offset - (100 * (1 - seconds / 3600))) < .001));
    assert.ok(Math.abs(halves[0].length - halves[1].length) < .1);
    assert.ok(halves.every(half => half.start === 180));
    assert.ok(Math.abs(halves[0].end + halves[1].end - 360) < .01);
  }
  await open('memo', 360, 360);
  assert.equal(await page.locator('.memo-row').count(), 8);
  assert.equal(await page.locator('.memo-row[aria-pressed="true"]').count(), 2);
  await page.keyboard.press('Tab');
  assert.equal(await activeDial.evaluate(el => el === document.activeElement), true);
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('.memo-scroll').evaluate(el => el === document.activeElement), true);
  await page.keyboard.press('Tab');
  assert.equal(await page.getByRole('button', { name: '整理桌面' }).evaluate(el => el.matches(':focus-visible')), true);
  await geometry(page);
  await button('整理桌面').tap();
  assert.equal(await button('整理桌面').getAttribute('aria-pressed'), 'true');
  assert.equal(await button('新增').count(), 0);
  assert.equal(await page.getByRole('textbox').count(), 0);
  const storageKey = 'esp-round.v1.memos';
  const records = Array.from({ length: 10 }, (_, index) => ({ text: `备忘 ${10 - index}`, done: index === 9 || index === 4 }));
  await page.evaluate(({ storageKey, records }) => localStorage.setItem(storageKey, JSON.stringify(records)), { storageKey, records });
  await page.reload();
  const memoRows = page.locator('.memo-row .note');
  assert.deepEqual(await memoRows.allTextContents(), ['备忘 2', '备忘 3', '备忘 4', '备忘 5', '备忘 7', '备忘 8', '备忘 9', '备忘 10']);
  assert.deepEqual(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).map(memo => memo.text), storageKey),
    ['备忘 10', '备忘 9', '备忘 8', '备忘 7', '备忘 5', '备忘 4', '备忘 3', '备忘 2']);
  await button('备忘 2').tap();
  assert.deepEqual(await memoRows.allTextContents(), ['备忘 3', '备忘 4', '备忘 5', '备忘 7', '备忘 8', '备忘 9', '备忘 10', '备忘 2']);
  const memoOffset = () => page.locator('.memo-scroll').evaluate(el => el.scrollTop);
  const thumbOffset = () => page.locator('[data-scroll-thumb]').getAttribute('stroke-dashoffset');
  assert.equal(await memoOffset(), 0);
  assert.equal(await thumbOffset(), '0');
  await swipe(170, 170, 263, 122);
  await page.waitForFunction(() => Number(document.querySelector('[data-scroll-thumb]').getAttribute('stroke-dashoffset')) < 0);
  assert.ok(await memoOffset() > 100, `Memo scroll position ${await memoOffset()}`);
  assert.equal(await button('备忘 7').getAttribute('aria-pressed'), 'false');
  await geometry(page);
  await shot(page, 'memo-scroll');
  await swipe(170, 170, 252, 149);
  assert.equal(await button('备忘 2').getAttribute('aria-pressed'), 'true');
  await geometry(page);
  await button('备忘 2').tap();
  assert.equal(await button('备忘 2').getAttribute('aria-pressed'), 'false');
  await swipe(170, 170, 118, 278);
  assert.ok(await memoOffset() < 60);
  await page.evaluate(({ storageKey, records }) => localStorage.setItem(storageKey, JSON.stringify(records.map(record => ({ ...record, done: false })))), { storageKey, records });
  await page.reload();
  assert.deepEqual(await memoRows.allTextContents(), ['备忘 3', '备忘 4', '备忘 5', '备忘 6', '备忘 7', '备忘 8', '备忘 9', '备忘 10']);
  assert.equal(await page.evaluate(key => JSON.parse(localStorage.getItem(key)).length, storageKey), 8);
  await swipe(252, 92, 180);
  assert.equal(await activeDial.getAttribute('data-screen'), 'timer');
  assert.equal(await readout(), '25:00');
  await assertArc(1500);
  await swipe(205, 205, 159, 121);
  assert.equal(await readout(), '28:00');
  await swipe(205, 205, 121, 159);
  assert.equal(await readout(), '25:00');
  await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 190, y: 166 }] });
  await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 190, y: 128 }] });
  await page.waitForFunction(() => document.querySelector('.dial-readout').textContent === '28:00');
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('esp-round.v1.timer-minutes')).focus), 25);
  await touch.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] });
  await page.waitForFunction(() => document.querySelector('.dial-readout').textContent === '25:00');
  assert.equal(await page.getByText('拖动外圈调整分钟').count(), 0);
  const ring = page.getByRole('slider');
  const timerKey = await button('开始').elementHandle();
  assert.equal(await button('重置计时').count(), 0);
  await turnRing(75, 134);
  assert.equal(await readout(), '60:00');
  assert.equal(await ring.getAttribute('aria-valuenow'), '60');
  await swipe(205, 205, 156, 108);
  assert.equal(await readout(), '60:00');
  await assertArc(3600);
  await geometry(page);
  await shot(page, 'timer-max');
  await button('休息').tap();
  await page.waitForFunction(() => document.querySelector('.dial-readout')?.textContent === '05:00', undefined, { timeout: 1500 });
  await turnRing(-16, 0);
  assert.equal(await readout(), '01:00');
  await assertArc(60);
  await button('专注').tap();
  assert.equal(await readout(), '60:00');
  await button('休息').tap();
  await ring.focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await readout(), '02:00');
  await button('开始').click();
  assert.equal(await timerKey.evaluate(el => el.isConnected && el.textContent.includes('暂停')), true);
  assert.equal(await button('重置计时').isVisible(), true);
  await page.clock.fastForward(2350);
  assert.match(await readout(), /^01:5[67-9]$/);
  await assertArc(60 + Number((await readout()).slice(-2)));
  assert.equal(await ring.count(), 0);
  await swipe(250, 100, 148);
  assert.equal(await activeDial.getAttribute('data-screen'), 'alarm');
  await swipe(100, 250, 148);
  assert.equal(await activeDial.getAttribute('data-screen'), 'timer');
  assert.match(await readout(), /^01:/);
  assert.equal(await button('暂停').locator('svg path').getAttribute('d'), 'M9 5v14m6-14v14');
  await geometry(page);
  await assertSharedLayout();
  await shot(page, 'timer-active');
  await page.setViewportSize({ width: 1024, height: 768 });
  await geometry(page);
  await assertSharedLayout();
  await page.setViewportSize({ width: 360, height: 360 });
  await button('暂停').click();
  const paused = await readout();
  await page.clock.fastForward(2000);
  assert.equal(await readout(), paused);
  await page.reload();
  assert.equal(await readout(), paused);
  await button('继续').click();
  await button('重置计时').click();
  assert.equal(await button('重置计时').count(), 0);
  assert.equal(await readout(), '02:00');
  await button('开始').click();
  await page.clock.fastForward(121000);
  assert.equal(await readout(), '00:00');
  assert.equal(await activeDial.locator('.arc-amount').first().isVisible(), false);
  assert.equal(await button('再来一次').count(), 1);
  await assertSharedLayout();
  await page.reload();
  assert.equal(await page.getByText('本轮完成').count(), 1);

  await open('alarm', 360, 360);
  assert.equal(await page.locator('.alarm-point').count(), 2);
  assert.equal(await button('编辑时间').count(), 0);
  assert.equal(await alarmTime(), '07:30');
  await page.locator('.alarm-point[data-action="select-1"] span').tap();
  assert.equal(await alarmTime(), '12:30');
  assert.equal(await button('单次').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.getByRole('switch').getAttribute('aria-checked'), 'false');
  await button('闹钟 07:30').tap();
  await swipe(130, 130, 158, 146);
  assert.equal(await alarmTime(), '08:30');
  await swipe(130, 130, 144, 156);
  assert.equal(await alarmTime(), '07:30');
  await turnRing(90, 120);
  assert.equal(await alarmTime(), '08:30');
  await swipe(130, 130, 144, 156);
  await swipe(235, 235, 166, 151);
  assert.equal(await alarmTime(), '07:31');
  await button('单次').tap();
  assert.equal(await button('单次').getAttribute('aria-pressed'), 'true');
  await geometry(page);
  await shot(page, 'alarm-once');
  const toggle = page.getByRole('switch');
  await toggle.tap();
  await page.reload();
  assert.equal(await toggle.getAttribute('aria-checked'), 'false');
  assert.equal(await alarmTime(), '07:31');
  assert.equal(await button('单次').getAttribute('aria-pressed'), 'true');
  await toggle.click();
  await page.clock.setSystemTime(new Date(2026, 11, 9, 7, 31, 0));
  await page.clock.runFor(350);
  assert.equal(await page.getByText('时间到', { exact: true }).count(), 1);
  await geometry(page);
  await assertSharedLayout();
  await shot(page, 'alarm-ringing');
  await button('5 分钟后').click();
  assert.equal(await page.getByText('稍后提醒已设置').count(), 1);
  await page.clock.fastForward(301000);
  assert.equal(await page.getByText('稍后提醒时间到').count(), 1);
  await button('停止').click();
  assert.equal(await toggle.getAttribute('aria-checked'), 'false');
  await button('每天').tap();
  await toggle.tap();
  await page.clock.setSystemTime(new Date(2026, 11, 10, 7, 31, 0));
  await page.clock.runFor(350);
  await button('停止').tap();
  assert.equal(await toggle.getAttribute('aria-checked'), 'true');

  await swipe(255, 96, 170);
  assert.equal(await activeDial.getAttribute('data-screen'), 'woodfish');
  const strike = button('敲一下');
  const tally = page.locator('.woodfish-count');
  await strike.tap();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await strike.focus();
  await page.keyboard.press('Space');
  assert.equal(await tally.textContent(), '2');
  assert.equal(await page.locator('.woodfish-pulse').evaluate(el => el.getAnimations().length), 1);
  assert.equal(await page.locator('.woodfish-mallet').evaluate(el => el.getAnimations().length), 1);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  assert.equal(await tally.textContent(), '2');
  await geometry(page);
  await swipe(217, 214, 157, 194);
  assert.equal(await activeDial.getAttribute('data-screen'), 'woodfish');
  assert.equal(await tally.textContent(), '2');
  await swipe(225, 90, 163);
  assert.equal(await activeDial.getAttribute('data-screen'), 'shell');
  assert.equal(await activeDial.getAttribute('data-theme'), 'teal');
  await button('外壳识别').tap();
  assert.equal(await page.locator('.shell-figure').count(), 0);
  const shellValues = () => page.locator('.shell-readings tbody td').allTextContents();
  const liveValues = () => page.locator('[data-shell-axis]').allTextContents();
  const confidence = () => page.locator('[data-shell-confidence]').textContent();
  const orbitArchived = ['12.8', '−27.5', '41.3'];
  const paired = (current, previous) => current.flatMap((value, index) => [value, previous[index]]);
  assert.equal(await confidence(), '待登记');
  const firstFrame = await liveValues();
  assert.ok(firstFrame.every(value => /^−?\d+\.\d$/.test(value)));
  await page.clock.runFor(520);
  assert.notDeepEqual(await liveValues(), firstFrame);
  assert.equal(await confidence(), '待登记');
  await geometry(page);
  await shot(page, 'shell-live-pending');
  await button('登记档案').tap();
  assert.deepEqual(await shellValues(), paired(['—', '—', '—'], orbitArchived));
  await button('返回识别').tap();
  assert.equal(await confidence(), '待登记');
  await button('返回形象').tap();
  assert.equal(await page.locator('.shell-name').textContent(), '好像是一件新衣服呢');
  await swipe(225, 90, 163);
  assert.equal(await activeDial.getAttribute('data-screen'), 'memo');
  await activeDial.focus();
  await page.keyboard.press('ArrowLeft');
  assert.equal(await activeDial.getAttribute('data-screen'), 'shell');
  await page.keyboard.press('ArrowLeft');
  assert.equal(await activeDial.getAttribute('data-screen'), 'woodfish');
  assert.equal(await tally.textContent(), '2');

  await open('shell', 1024, 768);
  const nameShell = button('模拟语音登记');
  const swapShell = button('切换示例外壳');
  await button('外壳识别').tap();
  const whaleArchived = await nameShell.evaluate(button => {
    const axes = Array.from(document.querySelectorAll('[data-shell-axis]'), cell => cell.textContent);
    button.click();
    return axes;
  });
  assert.equal(await page.locator('.shell-name').textContent(), 'Hi，我是云鲸领航员');
  assert.equal(await page.locator('.shell-figure circle').count(), 3);
  assert.equal(await nameShell.isDisabled(), true);
  await open('shell', 360, 360);
  assert.equal(await page.locator('.shell-name').textContent(), 'Hi，我是云鲸领航员');
  assert.equal(await page.locator('.shell-intro').textContent(), '我从云海来，最擅长给迷路的云指方向。');
  await geometry(page);
  await assertSharedLayout();
  await shot(page, 'shell-registered');
  await button('外壳识别').tap();
  const initialConfidence = await confidence();
  assert.match(initialConfidence, /^9[6-8]%$/);
  await page.clock.runFor(520);
  assert.notEqual(await confidence(), initialConfidence);
  assert.equal(await page.locator('.shell-confidence').evaluate(el => el.style.getPropertyValue('--shell-score')), await confidence());
  await geometry(page);
  await assertSharedLayout();
  await shot(page, 'shell-live');
  await button('登记档案').tap();
  assert.deepEqual(await shellValues(), paired(whaleArchived, orbitArchived));
  assert.deepEqual(await page.locator('.shell-readings strong').allTextContents(), ['云鲸领航员', '星环旅人']);
  assert.equal(await page.locator('[data-shell-name]').evaluateAll(labels => labels.every(label => label.scrollWidth <= label.clientWidth)), true);
  await geometry(page);
  await assertSharedLayout();
  await shot(page, 'shell-archive');
  await page.setViewportSize({ width: 1024, height: 768 });
  await swapShell.tap();
  assert.deepEqual(await page.locator('.shell-readings strong').allTextContents(), ['星环旅人', '云鲸领航员']);
  assert.deepEqual(await shellValues(), paired(orbitArchived, whaleArchived));
  await geometry(page);
  await assertSharedLayout();
  await button('返回识别').tap();
  assert.match(await confidence(), /^9[4-6]%$/);
  await geometry(page);
  await assertSharedLayout();
  await button('返回形象').tap();
  assert.equal(await page.locator('.shell-name').textContent(), 'Hi，我是星环旅人');
  assert.equal(await page.locator('.shell-intro').textContent(), '我绕着星环旅行，喜欢收集路上的新鲜事。');
  await geometry(page);
  await assertSharedLayout();
  await swapShell.tap();
  assert.equal(await page.locator('.shell-name').textContent(), 'Hi，我是云鲸领航员');
  await page.reload();
  await activeDial.focus();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  assert.equal(await button('返回形象').evaluate(el => el === document.activeElement), true);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  assert.deepEqual(await shellValues(), paired(whaleArchived, orbitArchived));
  assert.equal(await button('返回识别').evaluate(el => el === document.activeElement), true);
  await page.keyboard.press('Enter');
  assert.equal(await button('登记档案').evaluate(el => el === document.activeElement), true);

  await page.evaluate(() => {
    localStorage.removeItem('esp-round.v1.alarms');
    localStorage.setItem('esp-round.v1.alarm', JSON.stringify({ time: 485, enabled: false, lastDay: '2026-11-9', snoozeUntil: 0 }));
  });
  await open('alarm', 360, 360);
  assert.equal(await alarmTime(), '08:05');
  assert.equal(await page.locator('.alarm-point').count(), 1);
  assert.equal(await button('每天').getAttribute('aria-pressed'), 'true');
  assert.equal(await toggle.getAttribute('aria-checked'), 'false');
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('esp-round.v1.alarms'))[0].lastDay), '2026-11-9');
  await page.evaluate(() => localStorage.setItem('esp-round.v1.alarms', JSON.stringify([0, 1, 1439].map(time => ({ time, enabled: false, repeat: 'daily' })))));
  await page.reload();
  for (const time of ['00:00', '00:01', '23:59']) {
    await button(`闹钟 ${time}`).locator('span').tap();
    assert.equal(await alarmTime(), time);
  }
  await geometry(page);

  await page.evaluate(() => localStorage.setItem('esp-round.v1.alarms', JSON.stringify([440, 440].map((time, index) => ({ time, enabled: true, repeat: 'daily', lastDay: index ? '' : '2026-11-9' })))));
  await page.clock.setSystemTime(new Date(2026, 11, 11, 7, 19, 58));
  await page.reload();
  await page.clock.runFor(2500);
  assert.equal(await readout(), '07:20');
  await page.clock.fastForward(61000);
  await button('停止').tap();
  assert.equal(await readout(), '07:20');
  await button('停止').tap();
  assert.equal(await button('停止').count(), 0);

  const portableContext = await browser.newContext({ offline: true, viewport: { width: 1360, height: 960 }, reducedMotion: 'reduce' });
  const portable = await portableContext.newPage();
  await portable.clock.install({ time: new Date(2026, 11, 9, 6, 40, 0) });
  portable.on('pageerror', error => errors.push(error.message));
  await portable.goto(new URL('dist/ESP圆屏设计规范.html', root).href);
  await portable.waitForFunction(() => document.querySelector('.spec-source pre')?.textContent.startsWith('---'), undefined, { timeout: 5000 }).catch(error => {
    throw new Error(`${error.message}\n${errors.join('\n')}`);
  });
  assert.equal(await portable.locator('.spec-source pre').textContent(), design);
  await portable.getByRole('button', { name: '工具规范', exact: true }).click();
  assert.equal(await portable.locator('.spec-source pre').textContent(), toolGuide);
  const [offlineDownload] = await Promise.all([portable.waitForEvent('download'), portable.locator('.spec-controls a').click()]);
  assert.equal(offlineDownload.suggestedFilename(), 'TOOLS.md');
  assert.equal(await readFile(await offlineDownload.path(), 'utf8'), toolGuide);
  await portable.evaluate(() => {
    localStorage.setItem('esp-round.v1.memos', JSON.stringify([{ text: '已保存的备忘', done: false }]));
    localStorage.setItem('esp-round.v1.alarms', JSON.stringify([450, 750, 1110].map(time => ({ time, enabled: false, repeat: 'daily' }))));
  });
  await portable.reload();
  assert.equal(await portable.locator('.memo-row').count(), 8);
  assert.equal(await portable.locator('.alarm-point').count(), 2);
  assert.equal(await portable.getByRole('link', { name: '八条备忘录', exact: true }).count(), 0);
  await portable.getByRole('link', { name: 'English', exact: true }).click();
  await portable.getByRole('heading', { name: 'Desk Pet Design System' }).waitFor();
  assert.equal(await portable.locator('html').getAttribute('lang'), 'en');
  assert.equal(await portable.locator('.memo-count').textContent(), '6 to do');
  assert.deepEqual(await portable.locator('.dial[data-screen] .dial-title').allTextContents(), ['Memo', 'Focus Timer', 'Alarm', 'Woodfish', 'Shell Studio']);
  const visibleChinese = await portable.locator('.catalog-content').evaluate(el => {
    const clone = el.cloneNode(true);
    clone.querySelector('.spec-source').remove();
    return clone.textContent.split('\n').map(line => line.trim()).filter(line => /\p{Script=Han}/u.test(line));
  });
  assert.deepEqual(visibleChinese, []);
  await geometry(portable);
  await shot(portable, 'gallery-english');
  await portable.setViewportSize({ width: 360, height: 834 });
  await geometry(portable);
  await shot(portable, 'gallery-english-narrow');
  await portable.setViewportSize({ width: 1360, height: 960 });
  await portable.getByRole('link', { name: 'Open Memo', exact: true }).click();
  assert.equal(await portable.locator('.memo-row').count(), 8);
  const doneItem = portable.getByRole('button', { name: 'Tidy the desk' });
  await doneItem.click();
  assert.equal(await doneItem.getAttribute('aria-pressed'), 'true');
  await portable.getByRole('link', { name: '中文', exact: true }).click();
  assert.equal(await portable.getByRole('button', { name: '整理桌面' }).getAttribute('aria-pressed'), 'true');
  await portable.getByRole('link', { name: '← 设计规范' }).click();
  await portable.getByRole('link', { name: 'English', exact: true }).click();
  await portable.getByRole('link', { name: 'Open Alarm', exact: true }).click();
  assert.equal(await portable.locator('.alarm-point').count(), 2);
  await portable.getByRole('button', { name: 'Alarm 12:30' }).locator('span').click();
  assert.equal(await portable.getByRole('button', { name: 'Once' }).getAttribute('aria-pressed'), 'true');
  await portable.getByRole('link', { name: '← Design system' }).click();
  await portable.getByRole('link', { name: 'Open Focus Timer', exact: true }).click();
  await portable.getByRole('button', { name: 'Start', exact: true }).click();
  await portable.getByRole('button', { name: 'Pause', exact: true }).waitFor();
  await portable.getByRole('link', { name: '中文', exact: true }).click();
  await portable.getByRole('button', { name: '暂停', exact: true }).waitFor();
  await portable.getByRole('button', { name: '重置计时' }).click();
  await portable.goto(new URL('dist/ESP圆屏设计规范.html?screen=memo', root).href);
  assert.equal(await portable.locator('.dial-title').textContent(), '备忘录');
  assert.deepEqual(await portable.locator('.memo-row .note').allTextContents(), ['已保存的备忘']);
  await portable.getByRole('link', { name: '← 设计规范' }).click();
  assert.equal(await portable.locator('.dial[data-screen]').count(), 5);
  await portable.locator('[data-preview-theme="silver"]').click();
  assert.equal(await portable.locator('.palette-dial').getAttribute('data-theme'), 'silver');
  await portable.getByRole('link', { name: '打开敲木鱼单屏' }).click();
  await portable.getByRole('button', { name: '敲一下' }).click();
  assert.equal(await portable.locator('.woodfish-count').textContent(), '1');
  await portable.locator('.dial[data-screen]').focus();
  await portable.keyboard.press('ArrowRight');
  await portable.waitForURL(url => url.searchParams.get('screen') === 'shell');
  await portable.getByRole('button', { name: '模拟语音登记' }).click();
  assert.equal(await portable.locator('.shell-name').textContent(), 'Hi，我是云鲸领航员');
  await portable.getByRole('link', { name: 'English', exact: true }).click();
  assert.equal(await portable.locator('.shell-name').textContent(), 'Hi, I’m Cloud Pilot');
  await portable.setViewportSize({ width: 360, height: 834 });
  await geometry(portable);
  await shot(portable, 'shell-english');
  await portable.getByRole('button', { name: 'Shell ID', exact: true }).click();
  await geometry(portable);
  await portable.getByRole('button', { name: 'Records', exact: true }).click();
  await geometry(portable);
  await portable.getByRole('link', { name: '中文', exact: true }).click();
  await portable.setViewportSize({ width: 1360, height: 960 });
  await portable.getByRole('button', { name: '外壳识别' }).click();
  assert.match(await portable.locator('[data-shell-confidence]').textContent(), /^9[6-8]%$/);
  const offlineFrame = await portable.locator('[data-shell-axis]').allTextContents();
  await portable.waitForFunction(first => Array.from(document.querySelectorAll('[data-shell-axis]')).some((cell, index) => cell.textContent !== first[index]), offlineFrame);
  await portable.getByRole('button', { name: '登记档案' }).click();
  assert.deepEqual(await portable.locator('.shell-readings tbody td').allTextContents(), ['−36.4', '12.8', '18.7', '−27.5', '52.1', '41.3']);
  await portable.locator('.dial[data-screen]').focus();
  await portable.keyboard.press('ArrowRight');
  await portable.waitForURL(url => url.searchParams.get('screen') === 'memo');
  await portable.locator('.dial[data-screen="memo"]').waitFor();
  const firmware = await readFile(new URL('dist/esp_round_styles.h', root), 'utf8');
  assert.match(firmware, /#define ESP_ROUND_MEMO_LIMIT 8\b/);
  assert.match(firmware, /#define ESP_ROUND_TIMER_MAX_MINUTES 60\b/);
  assert.match(firmware, /#define ESP_ROUND_TIME_DRAG_STEP 12\b/);
  assert.match(firmware, /#define ESP_ROUND_RING_RADIUS 164\b/);
  assert.match(firmware, /#define ESP_ROUND_TIME_READOUT_FONT_SIZE 72\b/);
  assert.match(firmware, /#define ESP_ROUND_MODE_ROW_Y 194\b/);
  assert.match(firmware, /#define ESP_ROUND_ACTION_ROW_Y 242\b/);
  assert.equal((firmware.match(/ESP_ROUND_THEME_[A-Z]+,/g) || []).length, 10);
  assert.deepEqual(errors, []);
  console.log(results.join('\n'));
  console.log('PASS: geometry, 10 themes, memo scrolling and capacity, time and alarm controls, legacy storage, shell registration, live readings and confidence, bilingual offline HTML and gallery fixtures.');
} finally {
  await browser.close();
  server.kill();
}
