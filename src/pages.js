import { arc, faceTitle, icon, iconButton, layoutTokens, modeRow, pill, scrollArc, shellFigure, timeReadout, updateTimeHandles, woodfishFigure } from './components.js';
import { localizedMarkup, pendingLabel, previewMode, tr } from './locale.js';

const demoMemos = [
  { text: '整理桌面', done: false },
  { text: '给绿植浇水', done: false },
  { text: '读完新的一章', done: false },
  { text: '傍晚散步', done: false },
  { text: '收好今天的笔记', done: false },
  { text: '给耳机充电', done: false },
  { text: '查看今日安排', done: true },
  { text: '拿好门口的快递', done: true },
];
const storagePrefix = previewMode ? 'esp-round.preview.v1.' : 'esp-round.v1.';
const defaultMinutes = { focus: 25, rest: 5 };
const maxMinutes = layoutTokens('timer-max-minutes');
const halfAngle = layoutTokens('timer-half-angle');
const ringRadius = layoutTokens('time-ring-radius');
const controlSize = layoutTokens('control-size');
const dragStep = layoutTokens('time-drag-step');
const memoLimit = layoutTokens('memo-limit');
const timerLabels = { ready: '开始', running: '暂停', paused: '继续', done: '再来一次' };
const timerStatus = { ready: '', running: '进行中', paused: '已暂停', done: '本轮完成' };
const timerModes = [['focus', '专注'], ['rest', '休息']];
const alarmModes = [['daily', '每天'], ['once', '单次']];
const sampleShells = {
  whale: { name: '云鲸领航员', intro: '我从云海来，最擅长给迷路的云指方向。', axes: [-36.4, 18.7, 52.1], confidence: 98 },
  orbit: { name: '星环旅人', intro: '我绕着星环旅行，喜欢收集路上的新鲜事。', axes: [12.8, -27.5, 41.3], confidence: 96 },
};
const shellAxes = ['X', 'Y', 'Z'];
const axisReading = value => Number.isFinite(value) ? value.toFixed(1).replace('-', '−') : '—';
const arcOffset = seconds => 100 * (1 - seconds / (maxMinutes * 60));
const pad = number => String(number).padStart(2, '0');
const stamp = date => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(storagePrefix + key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(storagePrefix + key, JSON.stringify(value));
  } catch {
    // The current session can still operate when the browser blocks storage.
  }
}

function timeText(value) {
  return `${pad(Math.floor(value / 60))}:${pad(value % 60)}`;
}

function nextAlarmAt(time) {
  const now = new Date();
  const next = new Date(now);
  next.setHours(Math.floor(time / 60), time % 60, 0, 0);
  if (next <= now) next.setDate(next.getDate() + 1);
  return next.getTime();
}

function loadAlarms() {
  const legacy = read('alarm', null);
  const stored = read('alarms', null);
  const examples = [
    { time: 450, enabled: true, repeat: 'daily' },
    { time: 750, enabled: false, repeat: 'once' },
  ];
  const records = Array.isArray(stored) && stored.length ? stored : legacy ? [legacy] : examples;
  const alarms = records.map(alarm => {
    const time = Number.isFinite(alarm.time) ? Math.max(0, Math.min(1439, Math.round(alarm.time))) : 450;
    const enabled = Boolean(alarm.enabled);
    const repeat = alarm.repeat === 'once' ? 'once' : 'daily';
    const snoozeUntil = Number(alarm.snoozeUntil) || 0;
    const ringingReason = alarm.ringingReason || '';
    return { time, enabled, repeat, snoozeUntil, ringingReason,
      lastDay: alarm.lastDay || '',
      nextAt: Number(alarm.nextAt) || (enabled && repeat === 'once' && !ringingReason && !snoozeUntil ? nextAlarmAt(time) : 0) };
  });
  if (!Array.isArray(stored)) save('alarms', alarms);
  return alarms;
}

// Spread adjacent times along the dial so that each point has its own touch target.
function alarmPositions(alarms) {
  const points = alarms.map((alarm, index) => ({ index, angle: alarm.time / 4 })).sort((a, b) => a.angle - b.angle);
  const gaps = points.map((point, index) => (points[(index + 1) % points.length].angle + (index === points.length - 1 ? 360 : 0)) - point.angle);
  const start = (gaps.indexOf(Math.max(...gaps)) + 1) % points.length;
  const ordered = [...points.slice(start), ...points.slice(0, start)];
  const gap = Math.min(24, 360 / points.length);
  const raw = ordered.map((point, index) => point.angle + (index && point.angle < ordered[0].angle ? 360 : 0));
  const angles = [];
  for (let index = 0; index < raw.length; index++) angles.push(Math.max(raw[index], index ? angles[index - 1] + gap : raw[index]));
  if (angles.at(-1) - angles[0] > 360 - gap) angles.forEach((_, index) => { angles[index] = angles[0] + index * 360 / angles.length; });
  const shift = angles.reduce((sum, value, index) => sum + value - raw[index], 0) / angles.length;
  return ordered.map((point, index) => ({ index: point.index, angle: angles[index] - shift }));
}

function trimMemos(items) {
  const records = items.filter(memo => typeof memo?.text === 'string' && memo.text.trim());
  // Storage uses newest first. Evict the oldest completed entry before a pending one.
  while (records.length > memoLimit) {
    const done = records.findLastIndex(memo => memo.done);
    records.splice(done < 0 ? records.length - 1 : done, 1);
  }
  return records;
}

function orderedMemos(state) {
  return state.memos.map((memo, index) => ({ memo, index })).reverse()
    .sort((a, b) => Number(Boolean(a.memo.done)) - Number(Boolean(b.memo.done)));
}

function memoMarkup(state) {
  const remaining = state.memos.filter(memo => !memo.done).length;
  const rows = orderedMemos(state).map(({ memo, index }) =>
    `<li><button class="memo-row" data-action="memo-${index}" aria-pressed="${Boolean(memo.done)}"><span class="memo-check">${icon('check', 13)}</span><span class="note"></span></button></li>`
  ).join('');
  return `${faceTitle('备忘录', 'note')}
    <p class="memo-count dial-caption" aria-live="polite">${pendingLabel(remaining)}</p>
    <div class="memo-scroll" tabindex="0" role="region" aria-label="备忘列表"><ul class="memo-list">${rows || '<li class="memo-empty dial-caption">暂无备忘</li>'}</ul></div>
    ${scrollArc()}`;
}

function ringInput(label, min, max, value, text, disabled = false) {
  return `<svg viewBox="0 0 360 360" class="time-input" data-time-ring role="slider" tabindex="${disabled ? -1 : 0}"
      aria-label="${label}" aria-valuemin="${min}" aria-valuemax="${max}" aria-valuenow="${value}" aria-valuetext="${text}"${disabled ? ' hidden' : ''}>
    <circle cx="180" cy="180" r="148" stroke-width="48" data-ring-hit/>
    <circle class="ring-focus" cx="180" cy="180" r="169"/>
  </svg>`;
}

function timerMarkup(state) {
  const timer = state.timer;
  const minutes = state.minutes[timer.mode];
  return `<div class="timer-face" data-phase="${timer.phase}">
    ${arc({ progress: timer.remaining / (maxMinutes * 60), id: 'timer-gradient', adjustable: true })}
    ${ringInput('计时分钟', 1, maxMinutes, minutes, `${minutes} 分钟`, timer.phase !== 'ready')}
    ${faceTitle('番茄钟', 'timer')}
    ${timeReadout(timeText(timer.remaining), { kind: 'timer' })}
    <p class="dial-status time-status dial-caption" aria-live="polite">${timerStatus[timer.phase]}</p>
    ${modeRow('计时模式', timerModes, timer.mode)}
    <div class="actions">${pill(timerLabels[timer.phase], 'run', { glyph: timer.phase === 'running' ? 'pause' : 'play' })}${iconButton('reset', '重置计时', 'reset')}</div></div>`;
}

function alarmMarkup(state) {
  const alarm = state.alarms[state.selectedAlarm];
  if (state.ringing) {
    return `<div class="alarm-ringing">${faceTitle('闹钟', 'alarm')}
      ${timeReadout(timeText(alarm.time))}
      <p class="dial-status time-status dial-caption" role="status">${alarm.ringingReason === 'snooze' ? '稍后提醒时间到' : '时间到'}</p>
      <div class="actions">${pill('停止', 'dismiss')}${pill('5 分钟后', 'snooze', { kind: 'quiet' })}</div></div>`;
  }
  const hours = state.clockField === 'hour';
  const value = hours ? Math.floor(alarm.time / 60) : alarm.time % 60;
  return `<div class="alarm-face">${arc({ ticks: 60 })}
    ${ringInput(hours ? '闹钟小时' : '闹钟分钟', 0, hours ? 23 : 59, value, `${value} ${hours ? '点' : '分'}`)}
    <div class="alarm-points">${state.alarms.map((_, index) => `<button type="button" class="alarm-point" data-action="select-${index}"><span></span></button>`).join('')}</div>
    ${faceTitle('闹钟', 'alarm', { compact: true })}
    ${timeReadout(timeText(alarm.time), { kind: 'clock', field: state.clockField })}
    <p class="dial-status time-status dial-caption" aria-live="polite">${alarm.snoozeUntil ? '稍后提醒已设置' : ''}</p>
    ${modeRow('重复方式', alarmModes, alarm.repeat)}
    <div class="actions"><button class="alarm-switch" type="button" role="switch" aria-checked="${alarm.enabled}" aria-label="闹钟开关" data-action="toggle-alarm"><span class="switch-track" aria-hidden="true"></span><span>${alarm.enabled ? '已开启' : '已关闭'}</span></button></div></div>`;
}

function woodfishMarkup(state) {
  return `${faceTitle('敲木鱼', 'woodfish')}
    <button type="button" class="woodfish-key" data-action="strike" aria-label="敲一下">
      <span class="woodfish-pulse" aria-hidden="true"></span>
      ${woodfishFigure()}
    </button>
    <p class="dial-readout woodfish-count" aria-live="polite">${state.strikes}</p>
    <p class="dial-caption woodfish-caption">敲击次数</p>`;
}

function sampleShellFrame(state) {
  const { axes: [x, y, z], confidence } = sampleShells[state.shell.current];
  const step = state.shellSample;
  const shift = [0, .2, -.3, .1, -.2, .3][step % 6];
  return { axes: [x + shift, y - shift, z + 2 * shift], confidence: confidence - step % 3 };
}

function shellMarkup(state) {
  const { current, previous, records } = state.shell;
  const active = records[current];
  const prior = records[previous];
  if (state.shellView === 'archive') {
    return `${faceTitle('登记档案', 'compare')}
      <table class="shell-readings" aria-label="外壳登记时的地磁读数">
        <thead><tr>
          <td></td>
          <th scope="col"><span class="dial-caption">当前</span><strong data-shell-name="current">${active ? '' : '未登记'}</strong></th>
          <th scope="col"><span class="dial-caption">上一个</span><strong data-shell-name="previous">${prior ? '' : previous ? '未登记' : '暂无'}</strong></th>
        </tr></thead>
        <tbody>${shellAxes.map((axis, index) => `<tr><th scope="row">${axis}</th>
          <td>${axisReading(active?.axes?.[index])}</td><td>${axisReading(prior?.axes?.[index])}</td></tr>`).join('')}</tbody>
      </table>
      <div class="actions shell-detail-actions">${pill('返回识别', 'shell-live-back', { glyph: 'left', kind: 'quiet' })}</div>`;
  }
  if (state.shellView === 'live') {
    return `${faceTitle('外壳识别', 'compare')}
      <div class="shell-confidence"${active ? '' : ' data-pending'}>
        <strong data-shell-confidence>${active ? '' : '待登记'}</strong>
        <p class="dial-caption">识别置信度</p>
        <div class="shell-confidence-track" aria-hidden="true"><span></span></div>
      </div>
      <div class="shell-live">
        <p class="dial-caption">实时地磁 · 模拟</p>
        <dl>${shellAxes.map(axis => `<div><dt>${axis}</dt><dd data-shell-axis></dd></div>`).join('')}</dl>
      </div>
      <div class="actions shell-detail-actions">
        ${iconButton('left', '返回形象', 'shell-back')}
        ${pill('登记档案', 'shell-archive', { glyph: 'compare', kind: 'quiet' })}
      </div>`;
  }
  return `${faceTitle('形象工作台', 'shell')}
    ${shellFigure(active && current)}
    <div class="shell-greeting">
      <p class="shell-name">${active ? 'Hi，我是<span data-shell-name="current"></span>' : '好像是一件新衣服呢'}</p>
      <p class="shell-intro dial-caption">${active ? '' : '用语音给它取个名字'}</p>
    </div>
    <div class="actions shell-home-actions">${pill('外壳识别', 'shell-recognition', { glyph: 'compare' })}</div>`;
}

const renderPage = { memo: memoMarkup, timer: timerMarkup, alarm: alarmMarkup, woodfish: woodfishMarkup, shell: shellMarkup };

export function mountDial(dial, { direction = 0 } = {}) {
  const screen = dial.dataset.screen;
  const listeners = new AbortController();
  const { signal } = listeners;
  const state = {
    memos: [],
    timer: read('timer', { mode: 'focus', phase: 'ready', remaining: 1500, until: 0 }),
    minutes: { ...defaultMinutes, ...read('timer-minutes', {}) },
    alarms: screen === 'alarm' ? loadAlarms() : [],
    strikes: screen === 'woodfish' ? read('woodfish', 0) : 0,
    shell: screen === 'shell' ? read('shells', {
      current: 'whale', previous: 'orbit', records: { orbit: sampleShells.orbit },
    }) : null,
    shellView: 'home', shellSample: 0,
    selectedAlarm: 0, ringing: false, clockField: 'hour', memoOffset: 0,
  };
  function loadMemos() {
    const stored = read('memos', demoMemos.map(memo => ({ ...memo, example: true })).reverse());
    state.memos = trimMemos(Array.isArray(stored) ? stored : []);
    if (Array.isArray(stored) && stored.length !== state.memos.length) save('memos', state.memos);
  }
  if (screen === 'memo') loadMemos();
  if (screen === 'timer' && state.timer.phase === 'ready') {
    for (const mode of Object.keys(defaultMinutes)) state.minutes[mode] = Math.max(1, Math.min(maxMinutes, Math.round(Number(state.minutes[mode])) || defaultMinutes[mode]));
    state.timer.remaining = state.minutes[state.timer.mode] * 60;
  }
  const control = action => dial.querySelector(`[data-action="${action}"]`);

  function render({ animate = false, focus, slide = 0 } = {}) {
    const focused = dial.contains(document.activeElement) ? document.activeElement.dataset.action : '';
    dial.toggleAttribute('data-gesture-locked', Boolean(state.ringing));
    dial.innerHTML = `<div class="${animate ? 'dial-face' : 'dial-face dial-face-static'}"${slide ? ` data-slide="${slide}"` : ''}>
      ${localizedMarkup(renderPage[screen](state))}
    </div>`;
    if (screen === 'memo') {
      for (const node of dial.querySelectorAll('.memo-row .note')) {
        const memo = state.memos[Number(node.closest('button').dataset.action.slice(5))];
        node.textContent = memo.example === true ? tr(memo.text) : memo.text;
        node.title = node.textContent;
      }
      const list = dial.querySelector('.memo-scroll');
      list.scrollTop = state.memoOffset;
      list.addEventListener('scroll', updateMemoScroll, { signal, passive: true });
      updateMemoScroll();
    }
    if (screen === 'timer') updateTimerFace();
    if (screen === 'alarm' && !state.ringing) updateAlarmFace();
    if (screen === 'shell') {
      if (state.shellView === 'live') updateShellReadout();
      const intro = dial.querySelector('.shell-intro');
      if (intro && Object.hasOwn(state.shell.records, state.shell.current)) {
        intro.textContent = tr(sampleShells[state.shell.current]?.intro ?? '很高兴认识你，今天也一起探索吧。');
      }
      for (const label of dial.querySelectorAll('[data-shell-name]')) {
        const id = state.shell[label.dataset.shellName];
        const record = state.shell.records[id];
        if (record) label.textContent = record.name === sampleShells[id]?.name ? tr(record.name) : record.name;
      }
      const nameButton = dial.closest('.device-workbench')?.querySelector('[data-shell-demo="name"]');
      if (nameButton) nameButton.disabled = Object.hasOwn(state.shell.records, state.shell.current);
    }
    const action = focus ?? focused;
    if (!action) return;
    const target = control(action);
    const fallback = dial.querySelector('.memo-row');
    (target && !target.disabled ? target : fallback ?? dial).focus({ preventScroll: true });
  }

  function updateMemoScroll() {
    const list = dial.querySelector('.memo-scroll');
    const overflow = list.scrollHeight - list.clientHeight;
    state.memoOffset = list.scrollTop;
    const thumb = dial.querySelector('[data-scroll-thumb]');
    const length = Math.max(16, list.clientHeight / list.scrollHeight * 100);
    thumb.setAttribute('stroke-dasharray', `${length} 100`);
    thumb.setAttribute('stroke-dashoffset', overflow ? -list.scrollTop / overflow * (100 - length) : 0);
    dial.querySelector('.memo-scrollbar').toggleAttribute('hidden', overflow <= 0);
  }

  function updateTimer() {
    const timer = state.timer;
    if (timer.phase !== 'running') return false;
    timer.remaining = Math.max(0, Math.ceil((timer.until - Date.now()) / 1000));
    if (timer.remaining === 0) {
      timer.phase = 'done';
      timer.until = 0;
      save('timer', timer);
      return true;
    }
    return false;
  }

  function updateAlarm() {
    if (tuning) return false;
    const now = new Date();
    const minute = now.getHours() * 60 + now.getMinutes();
    const today = stamp(now);
    let changed = false;
    for (const alarm of state.alarms) {
      if (!alarm.enabled || alarm.ringingReason) continue;
      const due = alarm.snoozeUntil ? now.getTime() >= alarm.snoozeUntil
        : alarm.repeat === 'once' ? alarm.nextAt && now.getTime() >= alarm.nextAt
        : alarm.time === minute && alarm.lastDay !== today;
      if (!due) continue;
      alarm.ringingReason = alarm.snoozeUntil ? 'snooze' : 'scheduled';
      if (!alarm.snoozeUntil) alarm.lastDay = today;
      alarm.snoozeUntil = 0;
      alarm.nextAt = 0;
      changed = true;
    }
    if (changed) save('alarms', state.alarms);
    if (state.ringing) return false;
    const index = state.alarms.findIndex(alarm => alarm.enabled && alarm.ringingReason);
    if (index < 0) return false;
    state.selectedAlarm = index;
    state.ringing = true;
    return true;
  }

  function onTick() {
    if (screen === 'timer' && state.timer.phase === 'running') {
      const previous = state.timer.remaining;
      const completed = updateTimer();
      if (completed) updateTimerFace();
      else if (previous !== state.timer.remaining) updateTimerReadout();
    }
    if (screen === 'alarm' && updateAlarm()) render({ animate: true, focus: 'dismiss' });
  }

  function updateTimerReadout() {
    const [minutes, seconds] = timeText(state.timer.remaining).split(':');
    const [left, right] = dial.querySelectorAll('.time-digits');
    if (left.textContent !== minutes) left.textContent = minutes;
    if (right.textContent !== seconds) right.textContent = seconds;
    for (const half of dial.querySelectorAll('.arc-amount')) {
      half.setAttribute('stroke-dashoffset', arcOffset(state.timer.remaining));
    }
    if (state.timer.phase === 'ready') {
      const angle = halfAngle * state.timer.remaining / (maxMinutes * 60);
      updateTimeHandles(dial, [-angle, angle]);
    }
  }

  function updateTimerFace() {
    const timer = state.timer;
    const ready = timer.phase === 'ready';
    const busy = timer.phase === 'running' || timer.phase === 'paused';
    dial.querySelector('.timer-face').dataset.phase = timer.phase;
    const status = dial.querySelector('.dial-status');
    const statusLabel = tr(timerStatus[timer.phase]);
    if (status.textContent !== statusLabel) status.textContent = statusLabel;
    const run = control('run');
    const runLabel = tr(timerLabels[timer.phase]);
    if (run.lastElementChild.textContent !== runLabel) {
      run.firstElementChild.outerHTML = icon(timer.phase === 'running' ? 'pause' : 'play', 16);
      run.lastElementChild.textContent = runLabel;
    }
    control('reset').toggleAttribute('hidden', !busy);
    for (const mode of Object.keys(defaultMinutes)) {
      control(mode).disabled = busy;
      control(mode).setAttribute('aria-pressed', timer.mode === mode);
    }
    const ring = dial.querySelector('[data-time-ring]');
    ring.toggleAttribute('hidden', !ready);
    ring.setAttribute('tabindex', ready ? '0' : '-1');
    const readout = dial.querySelector('.dial-readout');
    readout.toggleAttribute('data-value-drag', ready);
    readout.tabIndex = ready ? 0 : -1;
    setRingValue(ring, state.minutes[timer.mode], '分钟');
    updateTimerReadout();
  }

  function updateAlarmFace() {
    const alarm = state.alarms[state.selectedAlarm];
    const hour = Math.floor(alarm.time / 60);
    const minute = alarm.time % 60;
    const hours = state.clockField === 'hour';
    for (const [field, value] of Object.entries({ hour, minute })) {
      control(field).setAttribute('aria-pressed', state.clockField === field);
      control(field).firstElementChild.textContent = pad(value);
    }
    const ring = dial.querySelector('[data-time-ring]');
    ring.setAttribute('aria-label', tr(hours ? '闹钟小时' : '闹钟分钟'));
    ring.setAttribute('aria-valuemax', hours ? 23 : 59);
    setRingValue(ring, hours ? hour : minute, hours ? '点' : '分');
    for (const { index, angle } of alarmPositions(state.alarms)) {
      const point = control(`select-${index}`);
      const record = state.alarms[index];
      const radians = angle * Math.PI / 180;
      const x = Math.sin(radians);
      const y = -Math.cos(radians);
      const inset = 20;
      point.style.left = `${180 - controlSize / 2 + x * (ringRadius - inset)}px`;
      point.style.top = `${180 - controlSize / 2 + y * (ringRadius - inset)}px`;
      point.style.setProperty('--point-x', `${x * inset}px`);
      point.style.setProperty('--point-y', `${y * inset}px`);
      point.setAttribute('aria-label', `${tr('闹钟')} ${timeText(record.time)}`);
      point.setAttribute('aria-pressed', state.selectedAlarm === index);
      point.dataset.enabled = record.enabled;
    }
    const toggle = control('toggle-alarm');
    toggle.setAttribute('aria-checked', alarm.enabled);
    toggle.lastElementChild.textContent = tr(alarm.enabled ? '已开启' : '已关闭');
    for (const repeat of ['daily', 'once']) control(repeat).setAttribute('aria-pressed', alarm.repeat === repeat);
    dial.querySelector('.dial-status').textContent = alarm.snoozeUntil ? tr('稍后提醒已设置') : '';
  }

  function setRingValue(ring, value, unit) {
    ring.setAttribute('aria-valuenow', value);
    ring.setAttribute('aria-valuetext', `${value} ${tr(unit)}`);
  }

  function timerAction(action) {
    const timer = state.timer;
    if (action === 'focus' || action === 'rest') {
      timer.mode = action;
      timer.remaining = state.minutes[action] * 60;
      timer.phase = 'ready';
    } else if (action === 'reset') {
      timer.phase = 'ready';
      timer.remaining = state.minutes[timer.mode] * 60;
      timer.until = 0;
    } else if (action === 'run') {
      updateTimer();
      if (timer.phase === 'running') {
        timer.phase = 'paused';
        timer.until = 0;
      } else {
        if (timer.phase === 'done') timer.remaining = state.minutes[timer.mode] * 60;
        timer.phase = 'running';
        timer.until = Date.now() + timer.remaining * 1000;
      }
    } else {
      return;
    }
    save('timer', timer);
    updateTimerFace();
    if (action === 'reset') control('run').focus({ preventScroll: true });
  }

  function memoAction(action) {
    if (!action.startsWith('memo-')) return;
    const memo = state.memos[Number(action.slice(5))];
    const button = control(action);
    const focused = button === document.activeElement;
    const list = dial.querySelector('.memo-list');
    memo.done = !memo.done;
    button.setAttribute('aria-pressed', memo.done);
    const remaining = state.memos.filter(item => !item.done).length;
    dial.querySelector('.memo-count').textContent = pendingLabel(remaining);
    for (const { index } of orderedMemos(state)) list.append(control(`memo-${index}`).parentNode);
    list.parentNode.scrollTop = state.memoOffset;
    if (focused) button.focus({ preventScroll: true });
    save('memos', state.memos);
  }

  function alarmAction(action) {
    const alarm = state.alarms[state.selectedAlarm];
    if (action.startsWith('select-')) {
      state.selectedAlarm = Number(action.slice(7));
      updateAlarmFace();
      return;
    }
    if (action === 'daily' || action === 'once') {
      if (alarm.repeat === action) return;
      alarm.repeat = action;
      alarm.nextAt = alarm.enabled ? nextAlarmAt(alarm.time) : 0;
    } else if (action === 'toggle-alarm') {
      alarm.enabled = !alarm.enabled;
      if (!alarm.enabled) alarm.snoozeUntil = 0;
      alarm.nextAt = alarm.enabled ? nextAlarmAt(alarm.time) : 0;
    } else if (action === 'dismiss' || action === 'snooze') {
      alarm.snoozeUntil = action === 'snooze' ? Date.now() + 5 * 60 * 1000 : 0;
      if (action === 'dismiss' && alarm.repeat === 'once') alarm.enabled = false;
      alarm.ringingReason = '';
      state.ringing = false;
    } else if (action === 'hour' || action === 'minute') {
      if (state.clockField === action) return;
      state.clockField = action;
      updateAlarmFace();
      return;
    } else {
      return;
    }
    save('alarms', state.alarms);
    if (action === 'dismiss' || action === 'snooze') {
      const nextRinging = updateAlarm();
      render({ focus: nextRinging ? 'dismiss' : 'toggle-alarm' });
    }
    else updateAlarmFace();
  }

  function woodfishAction(action) {
    if (action !== 'strike') return;
    state.strikes += 1;
    save('woodfish', state.strikes);
    dial.querySelector('.woodfish-count').textContent = state.strikes;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const pulse = dial.querySelector('.woodfish-pulse');
    const timing = getComputedStyle(dial);
    const mallet = dial.querySelector('.woodfish-mallet');
    for (const part of [pulse, mallet]) {
      for (const animation of part.getAnimations()) animation.cancel();
    }
    pulse.animate([
      { opacity: .82, transform: 'scale(.75)' },
      { opacity: 0, transform: 'scale(1.22)' },
    ], { duration: parseFloat(timing.getPropertyValue('--state-time')), easing: timing.getPropertyValue('--ease-arrive').trim() });
    mallet.animate([
      { transform: 'rotate(-11deg) translate(-1px, 3px)' },
      { transform: 'rotate(3deg) translate(0, -2px)', offset: .48 },
      { transform: 'none' },
    ], { duration: 270, easing: timing.getPropertyValue('--ease-arrive').trim() });
  }

  function updateShellReadout() {
    const { axes, confidence } = sampleShellFrame(state);
    dial.querySelectorAll('[data-shell-axis]').forEach((cell, index) => {
      cell.textContent = axisReading(axes[index]);
    });
    const meter = dial.querySelector('.shell-confidence');
    if (meter.hasAttribute('data-pending')) return;
    const score = `${confidence}%`;
    meter.querySelector('[data-shell-confidence]').textContent = score;
    meter.style.setProperty('--shell-score', score);
  }

  function shellAction(action) {
    const keyboardFocus = dial.querySelector('button:focus-visible');
    const routes = {
      'shell-recognition': ['live', 'shell-back'],
      'shell-archive': ['archive', 'shell-live-back'],
      'shell-live-back': ['live', 'shell-archive'],
      'shell-back': ['home', 'shell-recognition'],
    };
    const [view, focus] = routes[action];
    state.shellView = view;
    render({ animate: true, focus: keyboardFocus ? focus : '' });
  }

  if (screen === 'shell') {
    const simulator = dial.closest('.device-workbench')?.querySelector('[data-shell-simulator]');
    simulator?.addEventListener('click', event => {
      const action = event.target.closest('[data-shell-demo]')?.dataset.shellDemo;
      const model = state.shell;
      if (action === 'name' && !Object.hasOwn(model.records, model.current)) {
        const { name } = sampleShells[model.current];
        model.records[model.current] = { name, axes: sampleShellFrame(state).axes };
        state.shellView = 'home';
      } else if (action === 'swap') {
        const next = model.current === 'whale' ? 'orbit' : 'whale';
        model.previous = model.current;
        model.current = next;
        state.shellSample = 0;
      } else {
        return;
      }
      save('shells', model);
      render({ animate: true });
    }, { signal });
    const ticker = setInterval(() => {
      if (state.shellView !== 'live' || document.hidden) return;
      state.shellSample += 1;
      updateShellReadout();
    }, 500);
    signal.addEventListener('abort', () => clearInterval(ticker), { once: true });
  }

  const actions = { memo: memoAction, timer: timerAction, alarm: alarmAction, woodfish: woodfishAction, shell: shellAction };
  let tuning;
  const wrap = (value, period) => (value % period + period) % period;

  function valueFor(field) {
    if (screen === 'timer') return state.minutes[state.timer.mode];
    const { time } = state.alarms[state.selectedAlarm];
    return field === 'hour' ? Math.floor(time / 60) : time % 60;
  }

  function changeValue(field, value) {
    const previous = valueFor(field);
    const next = screen === 'timer' ? Math.max(1, Math.min(maxMinutes, value)) : wrap(value, field === 'hour' ? 24 : 60);
    if (next === previous) return;
    if (screen === 'timer') {
      state.minutes[state.timer.mode] = next;
      state.timer.remaining = next * 60;
      setRingValue(dial.querySelector('[data-time-ring]'), next, '分钟');
      updateTimerReadout();
    } else {
      state.alarms[state.selectedAlarm].time += (next - previous) * (field === 'hour' ? 60 : 1);
      updateAlarmFace();
    }
  }

  function commitValue(field, initial) {
    if (valueFor(field) === initial) return;
    if (screen === 'timer') {
      save('timer-minutes', state.minutes);
    } else {
      const alarm = state.alarms[state.selectedAlarm];
      alarm.lastDay = '';
      alarm.snoozeUntil = 0;
      alarm.nextAt = alarm.enabled ? nextAlarmAt(alarm.time) : 0;
      save('alarms', state.alarms);
      updateAlarmFace();
    }
  }

  function dragRing(event, field) {
    const { left, top, width, height } = dial.getBoundingClientRect();
    const dx = (event.clientX - left) / width - .5;
    const dy = (event.clientY - top) / height - .5;
    if (Math.hypot(dx, dy) < .24) return;
    const angle = Math.atan2(dx, -dy) * 180 / Math.PI;
    const steps = field === 'hour' ? 24 : 60;
    const requested = screen === 'timer'
      ? Math.round(Math.abs(angle) / halfAngle * maxMinutes)
      : Math.round(angle * steps / 360);
    changeValue(field, requested);
  }

  dial.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || state.ringing) return;
    const ring = event.target.closest('[data-time-ring]');
    const value = event.target.closest('[data-value-drag]');
    const list = event.target.closest('.memo-scroll');
    if (!ring && !value && !list) return;
    const field = screen === 'timer' ? 'minutes' : value?.dataset.valueDrag || state.clockField;
    tuning = { id: event.pointerId, field, ring, list, start: list ? list.scrollTop : valueFor(field),
      x: event.clientX, y: event.clientY, scale: dial.getBoundingClientRect().width / 360, active: Boolean(ring) };
    if (ring) {
      event.preventDefault();
      dial.setAttribute('data-tuning', '');
      dial.setPointerCapture(event.pointerId);
      dragRing(event, field);
    }
  }, { signal });
  dial.addEventListener('pointermove', event => {
    if (tuning?.id !== event.pointerId) return;
    const dy = (tuning.y - event.clientY) / tuning.scale;
    const dx = (tuning.x - event.clientX) / tuning.scale;
    if (!tuning.active) {
      if (Math.abs(dx) >= 10 && Math.abs(dx) > 1.4 * Math.abs(dy)) {
        tuning = undefined;
        return;
      }
      if (Math.abs(dy) < 8 || Math.abs(dy) <= 1.2 * Math.abs(dx)) return;
      tuning.active = true;
      dial.setAttribute('data-tuning', '');
      dial.setPointerCapture(event.pointerId);
      if (screen === 'alarm') state.clockField = tuning.field;
    }
    if (tuning.ring) dragRing(event, tuning.field);
    else if (tuning.list) tuning.list.scrollTop = tuning.start + dy;
    else changeValue(tuning.field, tuning.start + Math.trunc(dy / dragStep));
  }, { signal });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    dial.addEventListener(type, event => {
      if (type === 'lostpointercapture' && event.target !== dial) return;
      if (tuning?.id !== event.pointerId) return;
      const { ring, list, field, start, active } = tuning;
      tuning = undefined;
      if (!active) return;
      // Let the app-level gesture handler see which drag consumed this release.
      if (type === 'pointerup') event.preventDefault();
      dial.removeAttribute('data-tuning');
      if (list) {
        updateMemoScroll();
        return;
      }
      if (type === 'pointerup') {
        if (ring) dragRing(event, field);
        commitValue(field, start);
      } else changeValue(field, start);
    }, { signal });
  }
  dial.addEventListener('click', event => {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action) actions[screen](action);
  }, { signal });
  dial.addEventListener('keydown', event => {
    const ring = event.target.closest('[data-time-ring]');
    const value = event.target.closest('[data-value-drag]');
    const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key];
    if (!ring && (!value || !['ArrowUp', 'ArrowDown'].includes(event.key))) return;
    if (!step && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault();
    const field = screen === 'timer' ? 'minutes' : value?.dataset.valueDrag || state.clockField;
    const initial = valueFor(field);
    if (screen === 'alarm') state.clockField = field;
    const next = step ? initial + step
      : Number(ring.getAttribute(event.key === 'Home' ? 'aria-valuemin' : 'aria-valuemax'));
    changeValue(field, next);
    commitValue(field, initial);
  }, { signal });
  if (screen === 'memo') {
    window.addEventListener('storage', event => {
      if (event.key !== storagePrefix + 'memos') return;
      loadMemos();
      render();
    }, { signal });
  }

  if (screen === 'timer') updateTimer();
  if (screen === 'alarm') updateAlarm();
  render({ animate: true, slide: direction });
  if (screen === 'timer' || screen === 'alarm') {
    const ticker = setInterval(onTick, 250);
    document.addEventListener('visibilitychange', onTick, { signal });
    signal.addEventListener('abort', () => clearInterval(ticker), { once: true });
  }
  return () => listeners.abort();
}
