import { english, tr } from './locale.js';

export const screens = {
  memo: { name: '备忘录', icon: 'note', subtitle: 'Memo' },
  timer: { name: '番茄钟', icon: 'timer', subtitle: 'Focus' },
  alarm: { name: '闹钟', icon: 'alarm', subtitle: 'Alarm' },
  woodfish: { name: '敲木鱼', icon: 'woodfish', subtitle: 'Woodfish' },
  shell: { name: '形象工作台', icon: 'shell', subtitle: 'Shell Studio', theme: 'teal' },
};

const glyphs = {
  note: '<path d="M8 3h7l5 5v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v6h6M8 13h8M8 17h6"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M9 2h6M12 5V2m0 7v4l2 2m4-8 2-2"/>',
  alarm: '<circle cx="12" cy="13" r="7.5"/><path d="m3 6 4-3m10 0 4 3M7 19l-2 2m12-2 2 2m-7-12v4l2 1"/>',
  shell: '<path d="M8 5 4 7l-2 5 4 2 2-2v8h8v-8l2 2 4-2-2-5-4-2a4 4 0 0 1-8 0Z"/>',
  compare: '<path d="M12 4v16M4 7h4M4 12h4M4 17h4m8-10h4m-4 5h4m-4 5h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  reset: '<path d="M4 11a8 8 0 1 1 2 6M4 5v6h6"/>',
  play: '<path d="m9 5 11 7-11 7Z"/>',
  pause: '<path d="M9 5v14m6-14v14"/>',
  left: '<path d="m14 6-6 6 6 6"/>',
  right: '<path d="m10 6 6 6-6 6"/>',
  grid: '<rect x="4" y="4" width="5" height="5" rx="1"/><rect x="15" y="4" width="5" height="5" rx="1"/><rect x="4" y="15" width="5" height="5" rx="1"/><rect x="15" y="15" width="5" height="5" rx="1"/>',
  arrow: '<path d="M6 18 18 6M6 6h12v12"/>',
  download: '<path d="M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
};

// Contours from the supplied 木鱼.svg. Keep the opening visible at icon size.
const woodfishOutline = 'M1012.266667 508.16c-6.044444-40.888889-33.137778-63.573333-72.888889-70.684444-35.982222-6.471111-71.182222-1.706667-105.671111 7.253333-74.524444 19.413333-141.937778 52.408889-196.693334 109.013333-15.928889 16.497778-44.16 20.693333-62.933333 10.382222-16.64-9.102222-23.537778-24.604444-22.542222-42.595555 1.208889-21.831111 18.488889-38.257778 43.804444-43.591111 8.177778-1.706667 16.64-2.346667 25.031111-2.204445 37.76 0.355556 75.093333-2.56 111.36-13.653333 60.871111-18.702222 121.102222-38.897778 169.315556-83.911111 37.617778-35.128889 49.635556-80.853333 30.435555-118.257778-9.244444-18.062222-20.124444-35.2-33.493333-50.56-64.995556-74.595556-150.186667-103.04-244.622222-105.173333-127.431111-2.844444-241.92 38.755556-343.822222 115.2-92.942222 69.688889-159.928889 158.08-184.462223 275.342222-3.2 15.36-6.684444 30.648889-12.444444 45.368889-12.942222 33.351111-34.915556 59.235556-61.368889 82.346667-33.351111 29.226667-52.977778 65.351111-43.377778 111.217777 11.591111 55.395556 50.204444 84.337778 102.115556 95.146667 37.12 7.68 75.52 7.111111 111.431111 22.897778 46.293333 20.266667 94.506667 36.053333 143.431111 48 62.435556 15.288889 126.364444 20.48 190.577778 20.408889 25.955556 0.284444 51.697778-1.137778 77.582222-3.555556 76.871111-7.182222 150.613333-25.031111 218.666667-62.933333 75.022222-41.671111 130.346667-100.622222 155.377778-185.457778 15.573333-52.977778 13.084444-106.808889 5.191111-160z m-173.084445 313.884444c-67.128889 38.542222-140.657778 55.822222-216.96 61.724445-21.902222 1.706667-43.804444 5.475556-64.071111 3.626667-123.733333-1.208889-240.924444-23.822222-351.644444-77.511112-17.564444-8.533333-37.76-8.32-57.173334-9.244444-20.195556-0.924444-39.822222-4.408889-58.382222-13.084444-59.591111-28.088889-70.897778-94.506667-20.764444-137.457778 51.057778-43.662222 79.644444-97.635556 91.733333-163.697778 11.377778-62.08 42.808889-115.555556 83.911111-162.062222 104.106667-117.902222 234.88-181.475556 390.897778-187.022222 66.915556-2.346667 131.271111 12.728889 188.444444 51.271111 37.191111 25.031111 64.142222 58.666667 82.844445 99.555555 4.266667 9.315556 3.271111 17.706667-0.568889 26.453334-13.44 30.577778-35.413333 53.333333-64.426667 68.551111-71.608889 37.546667-146.417778 63.502222-228.622222 59.377777-15.146667-0.782222-29.653333 1.777778-43.591111 7.751112-32.071111 13.866667-51.271111 37.617778-52.053333 73.671111-0.711111 33.422222 14.862222 57.955556 44.373333 72.533333 28.16 13.937778 70.542222 7.111111 92.8-15.004444 67.84-67.626667 149.475556-104.248889 243.768889-113.066667 44.373333-4.124444 73.813333 12.515556 80.071111 47.004444 3.2 17.351111 4.622222 35.128889 5.262222 52.764445 4.48 115.697778-48.782222 198.115556-145.848889 253.866666z';
const woodfishInset = 'M839.182222 822.044444c-67.128889 38.542222-140.657778 55.822222-216.96 61.724445-21.902222 1.706667-43.804444 5.475556-64.071111 3.626667-123.733333-1.208889-240.924444-23.822222-351.644444-77.511112-17.564444-8.533333-37.76-8.32-57.173334-9.244444-20.195556-0.924444-39.822222-4.408889-58.382222-13.084444-59.591111-28.088889-70.897778-94.506667-20.764444-137.457778 51.057778-43.662222 79.644444-97.635556 91.733333-163.697778 11.377778-62.08 42.808889-115.555556 83.911111-162.062222 104.106667-117.902222 234.88-181.475556 390.897778-187.022222 66.915556-2.346667 131.271111 12.728889 188.444444 51.271111 37.191111 25.031111 64.142222 58.666667 82.844445 99.555555 4.266667 9.315556 3.271111 17.706667-0.568889 26.453334-13.44 30.577778-35.413333 53.333333-64.426667 68.551111-71.608889 37.546667-146.417778 63.502222-228.622222 59.377777-15.146667-0.782222-29.653333 1.777778-43.591111 7.751112-32.071111 13.866667-51.271111 37.617778-52.053333 73.671111-0.711111 33.422222 14.862222 57.955556 44.373333 72.533333 28.16 13.937778 70.542222 7.111111 92.8-15.004444 67.84-67.626667 149.475556-104.248889 243.768889-113.066667 44.373333-4.124444 73.813333 12.515556 80.071111 47.004444 3.2 17.351111 4.622222 35.128889 5.262222 52.764445 4.48 115.697778-48.782222 198.115556-145.848889 253.866666z';

export function icon(name, size = 18) {
  if (name === 'woodfish') {
    return `<svg width="${size}" height="${size}" viewBox="0 12 1024 1000" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${woodfishOutline}"/></svg>`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[name]}</svg>`;
}

export function woodfishFigure() {
  return `<svg class="woodfish-figure" width="162" height="138" viewBox="0 0 176 150" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="fish-shell" x1="0" y1="0" x2="0" y2="1">
        <stop stop-color="var(--accent)"/><stop offset=".51" stop-color="var(--edge)"/><stop offset="1" stop-color="var(--glow)"/>
      </linearGradient>
      <linearGradient id="fish-face" x1="0" y1="0" x2=".4" y2="1">
        <stop stop-color="var(--edge)"/><stop offset=".56" stop-color="var(--glow)"/><stop offset="1" stop-color="var(--screen-bg)"/>
      </linearGradient>
    </defs>
    <ellipse class="woodfish-shadow" cx="80" cy="137" rx="61" ry="8" fill="var(--screen-bg)"/>
    <g transform="translate(11 16) scale(.139)">
      <path fill="url(#fish-face)" d="${woodfishInset}"/>
      <path fill="url(#fish-shell)" fill-rule="evenodd" d="${woodfishOutline}"/>
    </g>
    <path class="woodfish-grain" d="M30 93c5-16 19-29 37-36m-28 39c7-12 18-21 31-27m-27 46c22 8 51 8 74-2" stroke="var(--accent)" stroke-linecap="round"/>
    <g class="woodfish-mallet">
      <path d="m112 57 43-40" stroke="var(--glow)" stroke-width="7" stroke-linecap="round"/>
      <path d="m112 55 43-40" stroke="var(--accent)" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="111" cy="57" rx="9" ry="7" transform="rotate(-43 111 57)" fill="url(#fish-shell)" stroke="var(--accent)" stroke-width=".8"/>
    </g>
  </svg>`;
}

export function shellFigure(figure) {
  const outfits = {
    whale: `<path fill="var(--accent)" d="M59 29a10 10 0 0 1 9-9 14 14 0 0 1 25 1 10 10 0 0 1 11 10H59Z"/>
      <path fill="url(#shell-figure-tone)" d="M62 85c-19 5-28 21-27 31 1 5 6 7 14 7h62c8 0 13-2 14-7 1-10-8-26-27-31Z"/>
      <path fill="url(#shell-figure-tone)" d="M80 27c21 0 34 8 46 20 6 6 12 9 20 13 5 3 4 7-2 8-8 1-14-2-21-5-1 22-17 36-43 36S38 85 37 63c-7 3-13 6-21 5-6-1-7-5-2-8 8-4 14-7 20-13 12-12 25-20 46-20Z"/>
      <path d="M66 98h28c-2 8-7 12-14 12s-12-4-14-12Z" fill="var(--accent)" opacity=".6"/>
      <circle cx="80" cy="63" r="30" fill="var(--screen-bg)" stroke="var(--accent)" stroke-opacity=".55"/>
      <circle cx="72" cy="63" r="2.8" fill="var(--accent)"/><circle cx="88" cy="63" r="2.8" fill="var(--accent)"/>`,
    orbit: `<circle cx="80" cy="59" r="34" fill="url(#shell-figure-tone)"/>
      <ellipse cx="80" cy="64" rx="64" ry="11" transform="rotate(-17 80 64)" fill="none" stroke="var(--accent)" stroke-width="2"/>
      <path d="M61 87h38l12 25a6 6 0 0 1-5 8H54a6 6 0 0 1-5-8Z" fill="url(#shell-figure-tone)"/>
      <rect x="56" y="45" width="48" height="32" rx="16" fill="var(--screen-bg)"/>
      <circle cx="72" cy="61" r="2.8" fill="var(--accent)"/><circle cx="88" cy="61" r="2.8" fill="var(--accent)"/>`,
  };
  return `<svg class="shell-figure" viewBox="0 0 160 128" aria-hidden="true">
    <defs><linearGradient id="shell-figure-tone" x2="0" y2="1">
      <stop stop-color="var(--accent)"/><stop offset="1" stop-color="var(--edge)"/>
    </linearGradient></defs>
    ${Object.hasOwn(outfits, figure) ? outfits[figure] : `<g transform="translate(36 25) scale(3.65)" fill="var(--glow)" fill-opacity=".32" stroke="var(--accent)" stroke-width=".55" stroke-linecap="round" stroke-linejoin="round">${glyphs.shell}</g>
      <path d="M121 22v14m-7-7h14m-3 13v8m-4-4h8" stroke="var(--accent)" stroke-width="1.3" stroke-linecap="round"/>`}
  </svg>`;
}

export function pill(label, action, { glyph, kind = 'primary', pressed, disabled } = {}) {
  return `<button type="button" class="pill" data-kind="${kind}" data-action="${action}"${pressed === undefined ? '' : ` aria-pressed="${pressed}"`}${disabled ? ' disabled' : ''}>${glyph ? icon(glyph, 16) : ''}<span>${label}</span></button>`;
}

export function iconButton(glyph, label, action, disabled = false) {
  return `<button type="button" class="icon-key" data-action="${action}" aria-label="${label}"${disabled ? ' disabled' : ''}>${icon(glyph)}</button>`;
}

export function faceTitle(label, glyph, { compact = false } = {}) {
  return `<h2 class="dial-title"${compact ? ' data-compact' : ''}>${icon(glyph, 20)}<span>${label}</span></h2>`;
}

export function timeReadout(value, { kind, field } = {}) {
  const [left, right] = value.split(':');
  const colon = '<span class="time-colon">:</span>';
  if (kind === 'clock') {
    const column = (key, label, digits) =>
      `<button type="button" class="clock-column" data-action="${key}" data-value-drag="${key}" aria-label="${label}" aria-pressed="${field === key}"><span class="time-digits" data-clock-value="${key}">${digits}</span></button>`;
    return `<div class="dial-readout time-readout" role="group" aria-label="闹钟时间">${column('hour', '小时', left)}${colon}${column('minute', '分钟', right)}</div>`;
  }
  const attributes = kind === 'timer' ? ' role="timer" data-value-drag tabindex="0" aria-label="计时分钟"' : '';
  return `<p class="dial-readout time-readout"${attributes}><span class="time-digits">${left}</span>${colon}<span class="time-digits">${right}</span></p>`;
}

export function modeRow(label, choices, selected) {
  return `<div class="mode-row" role="group" aria-label="${label}">${choices.map(([action, text]) =>
    pill(text, action, { kind: 'quiet', pressed: action === selected })).join('')}</div>`;
}

export function device(screen, content = '') {
  return `<div class="device"><div class="dial" data-theme="${screens[screen].theme ?? screen}" data-screen="${screen}" role="region" tabindex="0" aria-label="${dialLabel(screen)}" aria-description="${tr('左右滑动或按方向键切换应用')}">${content}</div></div>`;
}

export function dialLabel(screen) {
  return english ? `${tr(screens[screen].name)} display` : `${screens[screen].name}圆屏`;
}

export function scaleDevices(root) {
  const resize = new ResizeObserver(entries => {
    for (const { target, contentRect } of entries) {
      target.style.setProperty('--screen-scale', contentRect.width / 360);
    }
  });
  for (const box of root.querySelectorAll('.device')) resize.observe(box);
}

function polar(angle, radius) {
  const radians = angle * Math.PI / 180;
  return [180 + Math.sin(radians) * radius, 180 - Math.cos(radians) * radius].map(value => value.toFixed(2));
}

export const layoutTokens = name => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(`--${name}`));

export function arc({ progress, ticks = 60, id, adjustable = false }) {
  const radius = layoutTokens('time-ring-radius');
  const sweep = layoutTokens('timer-half-angle');
  const top = 180 - radius;
  const lines = Array.from({ length: ticks }, (_, index) => {
    const angle = index * 360 / ticks;
    const [x1, y1] = polar(angle, index % 5 === 0 ? 147 : 150);
    const [x2, y2] = polar(angle, 154);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }).join('');
  const left = polar(-sweep, radius).join(' ');
  const right = polar(sweep, radius).join(' ');
  const track = `M ${left} A ${radius} ${radius} 0 1 1 ${right}`;
  const halves = [left, right].map((end, direction) =>
    `M 180 ${top} A ${radius} ${radius} 0 0 ${direction} ${end}`);
  const markers = [-sweep * progress, sweep * progress];
  return `<svg class="dial-arc" viewBox="0 0 360 360" aria-hidden="true">
    <g class="arc-ticks" fill="none">${lines}</g>
    ${progress === undefined ? `<circle class="clock-track" cx="180" cy="180" r="${radius}" fill="none" stroke="var(--hairline)"/>` : `
      <defs><linearGradient id="${id}" x1="180" y1="296" x2="180" y2="16" gradientUnits="userSpaceOnUse"><stop stop-color="var(--edge)"/><stop offset="1" stop-color="var(--accent)"/></linearGradient></defs>
      <path class="arc-track" d="${track}" fill="none" stroke-width="6" stroke-linecap="round"/>
      ${halves.map(half => `<path class="arc-amount" d="${half}" pathLength="100" fill="none" stroke="url(#${id})" stroke-width="6" stroke-linecap="round" stroke-dasharray="100 102" stroke-dashoffset="${100 - progress * 100}"/>`).join('')}`}
    ${adjustable ? markers.map(angle => {
      const [x, y] = polar(angle, radius);
      return `<circle class="time-handle" cx="${x}" cy="${y}" r="5"/>`;
    }).join('') : ''}
  </svg>`;
}

export function updateTimeHandles(face, angles) {
  const radius = layoutTokens('time-ring-radius');
  face.querySelectorAll('.time-handle').forEach((handle, index) => {
    const [x, y] = polar(angles[index], radius);
    handle.setAttribute('cx', x);
    handle.setAttribute('cy', y);
  });
}

export function scrollArc() {
  const radius = layoutTokens('time-ring-radius');
  const path = `M ${polar(52, radius).join(' ')} A ${radius} ${radius} 0 0 1 ${polar(128, radius).join(' ')}`;
  return `<svg class="dial-arc memo-scrollbar" viewBox="0 0 360 360" aria-hidden="true">
    <path class="arc-track" d="${path}" fill="none" stroke-linecap="round"/>
    <path class="arc-amount" data-scroll-thumb d="${path}" pathLength="100" fill="none" stroke="var(--accent)" stroke-linecap="round"/>
  </svg>`;
}
