const pageQuery = new URLSearchParams(location.search);
export const english = pageQuery.get('lang') === 'en';
export const previewMode = !pageQuery.get('screen') || pageQuery.get('preview') === '1';

export function previewLink(screen) {
  const params = new URLSearchParams();
  if (screen) {
    params.set('screen', screen);
    if (previewMode) params.set('preview', '1');
  }
  if (english) params.set('lang', 'en');
  return '?' + params.toString();
}

export function languageLink() {
  const params = new URLSearchParams(location.search);
  if (english) params.delete('lang');
  else params.set('lang', 'en');
  return '?' + params.toString() + location.hash;
}

const translations = {
  '桌宠圆屏设计规范': 'Desk Pet Design System',
  '桌宠圆屏': 'Desk Pet',
  '目录': 'Navigation',
  '示范页面': 'Demos',
  '五个触控示范页面': 'Five touch demos',
  '圆屏色盘': 'Color palettes',
  '色盘': 'Palettes',
  '设计要素': 'Foundations',
  '控件': 'Controls',
  '规范原文': 'Specifications',
  '给备忘、专注和提醒留一块清晰的圆屏。': 'A round touch display for five desk tools.',
  '体验圆屏': 'Explore demos',
  '点箭头打开单屏，左右滑动切换工具。键盘可在圆屏上按左右方向键。': 'Open any tool in full view. Swipe left or right to move between tools.',
  '点选主题，在同一块圆屏上比较渐变、刻度和读数。': 'Preview each theme on the same round display.',
  '圆屏色彩预览': 'Round display color preview',
  '色彩预览': 'Theme preview',
  '可选主题': 'Themes',
  '可选配色': 'Alternate palette',
  '低位色晕': 'Low glow',
  '每个主题包含高亮色、贴底光和扩散光，中央读数沿用统一的白色。': 'Each theme pairs an accent with a base glow and a soft spread. Readouts stay white.',
  '查看全部配色 ↑': 'Explore palettes ↑',
  '居中读数': 'Centered readouts',
  '实屏读数 72px，等宽数字。': '72 px readouts with tabular figures.',
  '触控尺寸': 'Touch targets',
  '主要控件至少 48px。圆边承载光晕、刻度和进度。': 'Primary targets measure at least 48 px. The rim carries glow, ticks and progress.',
  '间距': 'Spacing',
  '按 4、8、12、16、24px 拉开层级。': 'Spacing scale: 4, 8, 12, 16 and 24 px.',
  '--space-xs 至 --space-xl': '--space-xs to --space-xl',
  '圆角': 'Shape',
  '短标签放在胶囊控件内。': 'Pill controls carry short labels.',
  '动效': 'Motion',
  '按压 110ms，状态 260ms，进场 240ms。': 'Press 110 ms, state 260 ms, entry 240 ms.',
  '重置计时（禁用样例）': 'Reset timer (disabled demo)',
  '白色胶囊承载主操作。次级操作使用暗底描边，图标按钮配合明确用途。': 'Light pills are primary. Outlined pills are secondary. Icon buttons have accessible names.',
  '规范文件': 'Specification files',
  '设计系统': 'Design system',
  '工具规范': 'Tool specifications',
  '载入中…': 'Loading…',
  '复制': 'Copy',
  '下载': 'Download',
  '已复制': 'Copied',
  '已选中原文': 'Text selected',
  '可从项目目录打开 DESIGN.md 和 TOOLS.md。': 'Open DESIGN.md and TOOLS.md from the project folder.',
  '← 设计规范': '← Design system',
  '左右滑动切换工具': 'Swipe to switch tools',
  '左右滑动或按方向键切换应用': 'Swipe or use the arrow keys to switch tools',
  '形象工作台模拟输入': 'Shell Studio simulation',
  '模拟输入 · 示例地磁读数': 'Simulation · Sample magnetic readings',
  '切换示例外壳': 'Swap shell',
  '模拟语音登记': 'Simulate voice registration',
  '备忘录': 'Memo', '番茄钟': 'Focus Timer', '闹钟': 'Alarm',
  '敲木鱼': 'Woodfish', '形象工作台': 'Shell Studio',
  '整理桌面': 'Tidy the desk', '给绿植浇水': 'Water the plants',
  '读完新的一章': 'Read a chapter', '傍晚散步': 'Take an evening walk',
  '收好今天的笔记': 'Put away today’s notes', '给耳机充电': 'Charge headphones',
  '查看今日安排': 'Review today’s plans', '拿好门口的快递': 'Pick up the parcel',
  '暂无待办': 'Nothing to do', '暂无备忘': 'No memos', '备忘列表': 'Memo list',
  '开始': 'Start', '暂停': 'Pause', '继续': 'Resume', '再来一次': 'Restart',
  '进行中': 'Running', '已暂停': 'Paused', '本轮完成': 'Complete',
  '专注': 'Focus', '休息': 'Break', '计时模式': 'Timer mode', '重置计时': 'Reset timer',
  '计时分钟': 'Timer minutes', '分钟': 'min', '小时': 'Hours', '点': 'h', '分': 'min',
  '闹钟时间': 'Alarm time', '闹钟小时': 'Alarm hours', '闹钟分钟': 'Alarm minutes',
  '每天': 'Daily', '单次': 'Once', '重复方式': 'Repeat', '闹钟开关': 'Alarm switch',
  '已开启': 'On', '已关闭': 'Off', '停止': 'Stop', '5 分钟后': '5 min',
  '稍后提醒已设置': 'Snoozed', '稍后提醒时间到': 'Snooze ended', '时间到': 'Alarm ringing',
  '敲一下': 'Tap the woodfish', '敲击次数': 'Taps',
  '外壳识别': 'Shell ID', '登记档案': 'Records',
  '外壳登记时的地磁读数': 'Magnetic readings at registration',
  '当前': 'Current', '上一个': 'Previous', '未登记': 'Unregistered', '暂无': 'None',
  '返回识别': 'Back to ID', '返回形象': 'Back to character', '待登记': 'New shell',
  '识别置信度': 'ID confidence', '实时地磁 · 模拟': 'Live magnetic field · Simulated',
  'Hi，我是': 'Hi, I’m ',
  '好像是一件新衣服呢': 'Looks like a new outfit!',
  '用语音给它取个名字': 'Give it a name by voice',
  '云鲸领航员': 'Cloud Pilot', '星环旅人': 'Ring Voyager',
  '我从云海来，最擅长给迷路的云指方向。': 'I guide lost clouds back home.',
  '我绕着星环旅行，喜欢收集路上的新鲜事。': 'I orbit the rings and collect little discoveries.',
  '很高兴认识你，今天也一起探索吧。': 'Nice to meet you. Let’s explore together.',
  '紫藤': 'Wisteria', '晴蓝': 'Sky', '蜜橙': 'Amber', '檀金': 'Sandalwood',
  '苔绿': 'Moss', '潮青': 'Tide', '雾蓝': 'Mist', '暮玫': 'Dusk Rose',
  '梅紫': 'Plum', '月灰': 'Moonstone',
};

export const tr = value => english ? (translations[value] ?? value) : value;

// Only static application templates pass through here. User data is assigned as text.
const translatable = new RegExp(Object.keys(translations).sort((a, b) => b.length - a.length)
  .map(value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
export const localizedMarkup = value => english ? value.replace(translatable, tr) : value;

export function pendingLabel(count) {
  return count ? english ? `${count} to do` : `${count} 项待办` : tr('暂无待办');
}
