/**
 * 双栏同步滚动
 * 职责：在 Markdown 编辑器与 Word 预览之间按源码行号同步滚动位置
 * 作用：预览中每个顶层块前插入带 data-line 的锚点，滚动时根据锚点在两侧之间插值换算位置
 */

const STORAGE_KEY = 'md2word-sync-scroll';
const MARKER_SELECTOR = '[data-source-line]';

let enabled = localStorage.getItem(STORAGE_KEY) !== 'false';
let editorView = null;
let previewEl = null;
// 当前由用户操作的一侧，只有该侧的滚动会带动另一侧，避免互相触发形成循环
let activeSide = 'editor';
let frame = null;
const listeners = new Set();

/**
 * 读取预览中的锚点：[{ line, top }]，top 为相对预览滚动内容顶部的像素位置
 */
const getAnchors = () => {
  const containerTop = previewEl.getBoundingClientRect().top - previewEl.scrollTop;
  // 第 0 行对应预览顶部（页边距之前），第 1 行之后由实际锚点决定
  const anchors = [{ line: 0, top: 0 }];
  previewEl.querySelectorAll(MARKER_SELECTOR).forEach(el => {
    const line = Number(el.getAttribute('data-source-line'));
    // 空锚点取其后紧跟的渲染元素的顶部，与可见内容精确对齐
    const target = el.classList.contains('source-line-anchor') ? (el.nextElementSibling || el) : el;
    const top = target.getBoundingClientRect().top - containerTop;
    const last = anchors[anchors.length - 1];
    // 只保留行号与位置都递增的锚点，保证插值单调
    if (line > last.line && top >= last.top) anchors.push({ line, top });
  });
  anchors.push({
    line: editorView.state.doc.lines + 1,
    top: Math.max(previewEl.scrollHeight, anchors[anchors.length - 1].top)
  });
  return anchors;
};

/**
 * 在锚点之间线性插值
 */
const interpolate = (anchors, value, from, to) => {
  let i = 0;
  while (i < anchors.length - 2 && anchors[i + 1][from] <= value) i++;
  const a = anchors[i];
  const b = anchors[i + 1];
  const ratio = b[from] === a[from] ? 0 : (value - a[from]) / (b[from] - a[from]);
  return a[to] + (b[to] - a[to]) * Math.min(Math.max(ratio, 0), 1);
};

/**
 * 编辑器当前顶部对应的（带小数的）行号
 */
const getEditorTopLine = () => {
  const { scrollTop } = editorView.scrollDOM;
  const block = editorView.lineBlockAtHeight(scrollTop);
  const line = editorView.state.doc.lineAt(block.from).number;
  return line + (block.height ? (scrollTop - block.top) / block.height : 0);
};

const scrollEditorToLine = (lineFloat) => {
  const { doc } = editorView.state;
  lineFloat = Math.max(lineFloat, 1);
  const lineNumber = Math.min(Math.floor(lineFloat), doc.lines);
  const block = editorView.lineBlockAt(doc.line(lineNumber).from);
  editorView.scrollDOM.scrollTop = block.top + block.height * (lineFloat - Math.floor(lineFloat));
};

const isAtBottom = (el) => el.scrollTop + el.clientHeight >= el.scrollHeight - 2;

const syncFrom = (side) => {
  if (!enabled || !editorView || !previewEl) return;
  const editorScroller = editorView.scrollDOM;
  if (side === 'editor') {
    previewEl.scrollTop = editorScroller.scrollTop <= 0 ? 0 : isAtBottom(editorScroller)
      ? previewEl.scrollHeight
      : interpolate(getAnchors(), getEditorTopLine(), 'line', 'top');
  } else if (previewEl.scrollTop <= 0) {
    editorScroller.scrollTop = 0;
  } else if (isAtBottom(previewEl)) {
    editorScroller.scrollTop = editorScroller.scrollHeight;
  } else {
    scrollEditorToLine(interpolate(getAnchors(), previewEl.scrollTop, 'top', 'line'));
  }
};

const scheduleSync = (side) => {
  if (side !== activeSide || frame) return;
  frame = requestAnimationFrame(() => {
    frame = null;
    syncFrom(side);
  });
};

const bindPane = (el, side) => {
  const activate = () => { activeSide = side; };
  const onScroll = () => scheduleSync(side);
  const events = ['pointerenter', 'pointerdown', 'wheel', 'touchstart', 'keydown', 'focusin'];
  events.forEach(name => el.addEventListener(name, activate, { passive: true }));
  el.addEventListener('scroll', onScroll, { passive: true });
  return () => {
    events.forEach(name => el.removeEventListener(name, activate));
    el.removeEventListener('scroll', onScroll);
  };
};

/**
 * 注册编辑器（CodeMirror EditorView）
 * @returns {Function} 取消注册
 */
export const registerEditor = (view) => {
  editorView = view;
  const unbind = bindPane(view.scrollDOM, 'editor');
  return () => {
    unbind();
    if (editorView === view) editorView = null;
  };
};

/**
 * 注册预览滚动容器
 * @returns {Function} 取消注册
 */
export const registerPreview = (el) => {
  previewEl = el;
  const unbind = bindPane(el, 'preview');
  // 图片加载完成会改变预览布局，由编辑器驱动时重新对齐
  const onLoad = (event) => {
    if (event.target.tagName === 'IMG' && activeSide === 'editor') scheduleSync('editor');
  };
  el.addEventListener('load', onLoad, true);
  return () => {
    unbind();
    el.removeEventListener('load', onLoad, true);
    if (previewEl === el) previewEl = null;
  };
};

/**
 * 预览内容更新后，按编辑器位置重新对齐
 */
export const resyncPreview = () => requestAnimationFrame(() => syncFrom('editor'));

export const isSyncScrollEnabled = () => enabled;

export const setSyncScrollEnabled = (value) => {
  enabled = value;
  localStorage.setItem(STORAGE_KEY, String(value));
  listeners.forEach(listener => listener(value));
  if (value) syncFrom('editor');
};

export const onSyncScrollChange = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const countLines = (text) => (text.match(/\n/g) || []).length;

/**
 * 计算列表项、表格行等子元素各自的源码行号（相对 token 起始行）
 */
const getChildLineOffsets = (token) => {
  if (token.type === 'list') {
    let offset = 0;
    return token.items.map(item => {
      const current = offset;
      offset += countLines(item.raw);
      return current;
    });
  }
  if (token.type === 'table') {
    // 表头占第 1 行，分隔行占第 2 行，之后每行一条数据
    return [0, ...token.rows.map((row, i) => i + 2)];
  }
  return null;
};

/**
 * 为 marked 词法分析得到的顶层 token 插入源码行号锚点
 * @param {Array} tokens - marked.lexer 的结果
 * @param {Function} offsetToLine - 将 token 在解析文本中的偏移量换算为原文行号
 * @returns {Array} 插入锚点后的 tokens（保留 links 属性）
 */
export const addSourceLineAnchors = (tokens, offsetToLine) => {
  const result = [];
  let offset = 0;
  tokens.forEach(token => {
    if (token.type !== 'space') {
      // 跳过 token 开头的空行，定位到内容所在行
      const leading = token.raw.length - token.raw.replace(/^\s*\n/, '').length;
      const line = offsetToLine(offset + leading);
      const childOffsets = getChildLineOffsets(token);
      const childAttr = childOffsets ? ` data-child-lines="${childOffsets.map(o => line + o).join(',')}"` : '';
      result.push({
        type: 'html',
        block: true,
        pre: false,
        raw: '',
        text: `<div class="source-line-anchor" data-source-line="${line}"${childAttr}></div>`
      });
    }
    result.push(token);
    offset += token.raw.length;
  });
  result.links = tokens.links;
  return result;
};

/**
 * 将锚点记录的子元素行号写到列表项、表格行上，使长列表/表格内部也能精确对齐
 * @param {HTMLElement} root - 预览内容根节点
 */
export const applyChildSourceLines = (root) => {
  root.querySelectorAll('.source-line-anchor[data-child-lines]').forEach(anchor => {
    const target = anchor.nextElementSibling;
    if (!target) return;
    const lines = anchor.getAttribute('data-child-lines').split(',');
    let children = [];
    if (target.tagName === 'UL' || target.tagName === 'OL') {
      children = [...target.children].filter(el => el.tagName === 'LI');
    } else if (target.tagName === 'TABLE') {
      children = [...target.querySelectorAll('tr')];
    }
    children.forEach((el, i) => {
      if (lines[i]) el.setAttribute('data-source-line', lines[i]);
    });
  });
};
