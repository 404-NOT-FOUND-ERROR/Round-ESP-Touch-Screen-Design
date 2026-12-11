import { arc, device, faceTitle, icon, iconButton, pill, screens } from './components.js';
import { english, languageLink, previewLink, tr } from './locale.js';

const themes = {
  memo: '紫藤', timer: '晴蓝', alarm: '蜜橙', woodfish: '檀金',
  moss: '苔绿', teal: '潮青', mist: '雾蓝', rose: '暮玫', plum: '梅紫', silver: '月灰',
};

function languageControl() {
  const href = languageLink().replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
  return `<a class="catalog-control language-control" href="${href}" lang="${english ? 'zh-CN' : 'en'}">${english ? '&#20013;&#25991;' : 'English'}</a>`;
}

function paletteMarkup() {
  return `<div class="palette-board">
    <div class="device palette-device">
      <div class="dial palette-dial" data-theme="woodfish" aria-label="圆屏色彩预览">
        ${arc({ progress: .72, id: 'palette-gradient' })}
        ${faceTitle('色彩预览', 'grid')}
        <p class="dial-readout">08:30</p>
        <p class="dial-status dial-caption" data-theme-name role="status">${themes.woodfish}</p>
      </div>
    </div>
    <div class="palette-options" role="group" aria-label="可选主题">
      ${Object.entries(themes).map(([key, name]) => `<button class="palette-option" type="button" data-preview-theme="${key}" aria-pressed="${key === 'woodfish'}">
        <span class="palette-swatch" data-theme="${key}" aria-hidden="true"></span>
        <span class="palette-name">${name}<small>${Object.values(screens).find(screen => screen.theme === key)?.name ?? screens[key]?.name ?? '可选配色'}</small></span>
      </button>`).join('')}
    </div>
  </div>`;
}

export function galleryMarkup() {
  return `<header class="catalog-header">
    <div class="catalog-bar">
      <a class="catalog-mark" href="${previewLink()}"><span class="mark-symbol" aria-hidden="true"></span>桌宠圆屏</a>
      <nav class="catalog-nav" aria-label="目录"><a href="#examples">示范页面</a><a href="#palette">色盘</a><a href="#foundations">设计要素</a><a href="#components">控件</a><a href="#source">规范原文</a></nav>
      ${languageControl()}
    </div>
  </header>
  <main class="catalog-content">
    <section class="hero" aria-labelledby="catalog-title">
      <div class="hero-rail">
        <div><div class="eyebrow">ESP · 360 × 360</div><h1 id="catalog-title">桌宠圆屏设计规范</h1><p>给备忘、专注和提醒留一块清晰的圆屏。</p></div>
        <div class="hero-actions"><a class="catalog-control" data-primary href="#examples">体验圆屏 ${icon('arrow', 13)}</a></div>
      </div>
    </section>
    <section id="examples" aria-label="五个触控示范页面">
      <div class="live-board">
        ${Object.entries(screens).map(([key, screen]) => `<article class="sample">${device(key)}
          <div class="sample-label"><div><strong>${screen.name}</strong>${english ? '' : `<small>${screen.subtitle}</small>`}</div><a href="${previewLink(key)}" aria-label="${english ? `Open ${tr(screen.name)}` : `打开${screen.name}单屏`}">${icon('arrow', 16)}</a></div>
        </article>`).join('')}
      </div>
      <p class="catalog-footnote">点箭头打开单屏，左右滑动切换工具。键盘可在圆屏上按左右方向键。</p>
    </section>
    <section id="palette" class="catalog-section" aria-labelledby="palette-title">
      <h2 id="palette-title">圆屏色盘</h2>
      <p class="palette-intro">点选主题，在同一块圆屏上比较渐变、刻度和读数。</p>
      ${paletteMarkup()}
    </section>
    <section id="foundations" class="catalog-section" aria-labelledby="foundations-title">
      <h2 id="foundations-title">设计要素</h2>
      <div class="foundation-grid">
        <article class="foundation-card" id="glow"><h3>低位色晕</h3><p>每个主题包含高亮色、贴底光和扩散光，中央读数沿用统一的白色。</p><a class="source-label" href="#palette">查看全部配色 ↑</a></article>
        <article class="foundation-card" id="type"><h3>居中读数</h3><p class="type-sample">25:00</p><p>实屏读数 72px，等宽数字。</p><small class="source-label">--type-readout</small></article>
        <article class="foundation-card" id="touch"><h3>触控尺寸</h3><div class="measure"><span>48</span> × 48 px</div><p>主要控件至少 48px。圆边承载光晕、刻度和进度。</p><small class="source-label">--control-size / --safe-radius</small></article>
        <article class="foundation-card" id="spacing"><h3>间距</h3><div class="space-samples" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><p>按 4、8、12、16、24px 拉开层级。</p><small class="source-label">--space-xs 至 --space-xl</small></article>
        <article class="foundation-card" id="shape"><h3>圆角</h3><div class="shape-sample" aria-hidden="true"></div><p>短标签放在胶囊控件内。</p><small class="source-label">--pill</small></article>
        <article class="foundation-card" id="motion"><h3>动效</h3><p>按压 110ms，状态 260ms，进场 240ms。</p><small class="source-label">--press-time / --state-time / --entry-time</small></article>
      </div>
    </section>
    <section id="components" class="catalog-section" aria-labelledby="components-title">
      <h2 id="components-title">控件</h2>
      <div class="foundation-card">
        <div class="dial component-demo" data-theme="timer">
          ${pill('开始', 'sample', { glyph: 'play', pressed: false })}
          ${pill('休息', 'sample', { kind: 'quiet', pressed: false })}
          ${iconButton('reset', '重置计时（禁用样例）', 'sample-reset', true)}
        </div>
        <p>白色胶囊承载主操作。次级操作使用暗底描边，图标按钮配合明确用途。</p>
        <small class="source-label">src/components.js · DESIGN.md §04–05</small>
      </div>
    </section>
    <section id="source" class="catalog-section" aria-labelledby="source-title">
      <div class="spec-heading">
        <h2 id="source-title">规范原文</h2>
        <div class="spec-controls"><button type="button" class="catalog-control" data-copy>${icon('copy', 14)}<span>复制</span></button><a class="catalog-control" href="./DESIGN.md" data-source-download download="DESIGN.md">${icon('download', 15)} 下载</a></div>
      </div>
      <div class="spec-files" role="group" aria-label="规范文件">
        <button type="button" class="catalog-control" data-source-file="DESIGN.md" aria-pressed="true">设计系统</button>
        <button type="button" class="catalog-control" data-source-file="TOOLS.md" aria-pressed="false">工具规范</button>
      </div>
      ${english ? '<p class="source-language">Original specifications in Chinese</p>' : ''}
      <div class="spec-source"><pre lang="zh-CN" tabindex="0" aria-label="Markdown">载入中…</pre></div>
    </section>
    <footer class="catalog-footer"><span>桌宠圆屏设计规范</span><span>360 × 360 · v2.1</span></footer>
  </main>`;
}

export function singleMarkup(screen) {
  const name = screens[screen].name;
  return `<main class="device-workbench" aria-label="${english ? `${tr(name)} preview` : `${name}预览`}">
    <div class="device-workbench-bar"><a href="${previewLink()}">← 设计规范</a>${languageControl()}</div>
    ${device(screen)}
    <p class="device-workbench-note">左右滑动切换工具</p>
    <div class="shell-simulator" data-shell-simulator role="group" aria-label="形象工作台模拟输入"${screen === 'shell' ? '' : ' hidden'}>
      <p class="device-workbench-note">模拟输入 · 示例地磁读数</p>
      <button class="catalog-control" type="button" data-shell-demo="swap">切换示例外壳</button>
      <button class="catalog-control" type="button" data-shell-demo="name">模拟语音登记</button>
    </div>
  </main>`;
}

export async function mountSource(root) {
  const options = root.querySelector('.palette-options');
  options?.addEventListener('click', event => {
    const button = event.target.closest('[data-preview-theme]');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;
    options.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-pressed', 'true');
    const theme = button.dataset.previewTheme;
    root.querySelector('.palette-dial').dataset.theme = theme;
    root.querySelector('[data-theme-name]').textContent = tr(themes[theme]);
  });
  const sample = root.querySelector('.component-demo');
  sample?.addEventListener('click', event => {
    const button = event.target.closest('[data-action="sample"]');
    if (button) button.setAttribute('aria-pressed', button.getAttribute('aria-pressed') !== 'true');
  });
  const pre = root.querySelector('.spec-source pre');
  if (!pre) return;
  const copy = root.querySelector('[data-copy]');
  const selector = root.querySelector('.spec-files');
  const files = [...selector.querySelectorAll('[data-source-file]')];
  const download = root.querySelector('[data-source-download]');
  const current = () => selector.querySelector('[aria-pressed="true"]').dataset.sourceFile;
  const label = copy.querySelector('span');
  let feedback;
  try {
    const embedded = document.querySelector('#design-source-data');
    const sources = embedded ? JSON.parse(embedded.textContent) : Object.fromEntries(await Promise.all(files.map(async button => {
      const file = button.dataset.sourceFile;
      const response = await fetch(`./${file}`);
      if (!response.ok) throw new Error(`Unavailable: ${file}`);
      return [file, await response.text()];
    })));
    const urls = Object.fromEntries(Object.entries(sources).map(([file, source]) =>
      [file, URL.createObjectURL(new Blob([source], { type: 'text/markdown;charset=utf-8' }))]));
    function showSource(file) {
      for (const button of files) button.setAttribute('aria-pressed', button.dataset.sourceFile === file);
      clearTimeout(feedback);
      label.textContent = tr('复制');
      pre.textContent = sources[file];
      pre.scrollTop = 0;
      pre.setAttribute('aria-label', file);
      download.href = urls[file];
      download.download = file;
    }
    showSource(current());
    selector.addEventListener('click', event => {
      const button = event.target.closest('[data-source-file]');
      if (button) showSource(button.dataset.sourceFile);
    });
    copy.addEventListener('click', async () => {
      const file = current();
      try {
        await navigator.clipboard.writeText(sources[file]);
        if (current() !== file) return;
        label.textContent = tr('已复制');
      } catch {
        if (current() !== file) return;
        const range = document.createRange();
        range.selectNodeContents(pre);
        const selection = getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        label.textContent = tr('已选中原文');
      }
      clearTimeout(feedback);
      feedback = setTimeout(() => { label.textContent = tr('复制'); }, 1800);
    });
  } catch {
    pre.textContent = tr('可从项目目录打开 DESIGN.md 和 TOOLS.md。');
    copy.disabled = true;
  }
}
