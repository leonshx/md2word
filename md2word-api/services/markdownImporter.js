/**
 * Markdown 导入服务
 * 职责：读取 Markdown 文档中引用的配图（相对路径/绝对路径/file:// /网络图片/Obsidian 嵌入），
 *       将其保存到本地图片目录，并把文档中的图片链接改写为可访问的 /uploads/ 地址
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { fileURLToPath } = require('url');

const IMAGE_EXTS = ['.png', '.jpg', '.jpeg', '.gif', '.bmp', '.tif', '.tiff', '.webp', '.svg'];
const WORD_UNSUPPORTED_EXTS = ['.svg'];
const MARKDOWN_EXTS = ['.md', '.markdown', '.mdown', '.mkd', '.txt'];
const UPLOAD_URL_PREFIX = '/uploads/';
const REMOTE_TIMEOUT_MS = 15000;
const INDEX_MAX_DEPTH = 5;
const INDEX_MAX_FILES = 20000;

const isImagePath = (p) => IMAGE_EXTS.includes(path.extname(p.split(/[?#]/)[0]).toLowerCase());
const isMarkdownPath = (p) => MARKDOWN_EXTS.includes(path.extname(p).toLowerCase());

/**
 * 根据文件头判断图片扩展名
 */
const sniffImageExt = (buf) => {
  if (buf.length < 12) return null;
  const hex = buf.subarray(0, 4).toString('hex');
  if (hex === '89504e47') return '.png';
  if (hex.startsWith('ffd8ff')) return '.jpg';
  if (hex.startsWith('474946')) return '.gif';
  if (hex.startsWith('424d')) return '.bmp';
  if (hex === '49492a00' || hex === '4d4d002a') return '.tiff';
  if (buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') return '.webp';
  const head = buf.subarray(0, 512).toString('utf8').trimStart();
  if (head.startsWith('<svg') || (head.startsWith('<?xml') && head.includes('<svg'))) return '.svg';
  return null;
};

/**
 * 将图片内容保存到本地图片目录（按内容哈希去重）
 * @returns {{url: string, ext: string}}
 */
const storeImage = (buffer, uploadDir, fallbackExt = '.png') => {
  const ext = sniffImageExt(buffer) || (IMAGE_EXTS.includes(fallbackExt) ? fallbackExt : '.png');
  const name = `${crypto.createHash('sha1').update(buffer).digest('hex').slice(0, 16)}${ext}`;
  fs.mkdirSync(uploadDir, { recursive: true });
  const target = path.join(uploadDir, name);
  if (!fs.existsSync(target)) fs.writeFileSync(target, buffer);
  return { url: `${UPLOAD_URL_PREFIX}${name}`, ext };
};

const safeDecode = (s) => {
  try { return decodeURIComponent(s); } catch { return s; }
};

/**
 * 磁盘目录图片来源：基于 Markdown 文件所在目录解析图片
 */
const createDirectorySource = (baseDir) => {
  let basenameIndex = null;

  const buildIndex = () => {
    basenameIndex = new Map();
    let count = 0;
    const walk = (dir, depth) => {
      if (depth > INDEX_MAX_DEPTH || count > INDEX_MAX_FILES) return;
      let entries = [];
      try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
      for (const entry of entries) {
        if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full, depth + 1);
        else if (isImagePath(entry.name)) {
          count++;
          const key = entry.name.toLowerCase();
          if (!basenameIndex.has(key)) basenameIndex.set(key, full);
        }
      }
    };
    walk(baseDir, 0);
  };

  const readIfFile = (p) => {
    try {
      return fs.statSync(p).isFile() ? fs.readFileSync(p) : null;
    } catch {
      return null;
    }
  };

  return {
    find(ref) {
      const candidates = [ref, safeDecode(ref)].map(r => r.replace(/\\/g, '/'));
      for (const c of candidates) {
        const data = readIfFile(path.isAbsolute(c) || /^[a-zA-Z]:\//.test(c) ? c : path.resolve(baseDir, c));
        if (data) return { data, name: path.basename(c) };
      }
      if (!basenameIndex) buildIndex();
      const hit = basenameIndex.get(path.posix.basename(candidates[1]).toLowerCase());
      const data = hit && readIfFile(hit);
      return data ? { data, name: path.basename(hit) } : null;
    }
  };
};

/**
 * 上传文件图片来源：浏览器一并上传的 Markdown 与配图文件
 * @param {Array<{relPath: string, data: Buffer}>} files
 * @param {string} markdownRelPath - Markdown 文件的相对路径
 */
const createUploadedSource = (files, markdownRelPath) => {
  const byPath = new Map();
  const byName = new Map();
  for (const f of files) {
    const rel = path.posix.normalize(f.relPath.replace(/\\/g, '/'));
    byPath.set(rel.toLowerCase(), f);
    const key = path.posix.basename(rel).toLowerCase();
    if (!byName.has(key)) byName.set(key, f);
  }
  const mdDir = path.posix.dirname(markdownRelPath.replace(/\\/g, '/'));

  return {
    find(ref) {
      const decoded = safeDecode(ref).replace(/\\/g, '/');
      const rel = path.posix.normalize(path.posix.join(mdDir, decoded)).toLowerCase();
      const f = byPath.get(rel) || byName.get(path.posix.basename(decoded).toLowerCase());
      return f ? { data: f.data, name: path.posix.basename(f.relPath) } : null;
    }
  };
};

const downloadRemoteImage = async (url) => {
  const response = await fetch(url.startsWith('//') ? `https:${url}` : url, {
    signal: AbortSignal.timeout(REMOTE_TIMEOUT_MS),
    headers: { 'User-Agent': 'Mozilla/5.0 MD2Word-Desktop' }
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data = Buffer.from(await response.arrayBuffer());
  if (!sniffImageExt(data)) throw new Error('不是有效的图片');
  return data;
};

/**
 * 对 Markdown 中除代码块以外的部分执行替换
 */
const replaceOutsideCodeBlocks = (markdown, replacer) => {
  const parts = markdown.split(/(^ {0,3}(```|~~~)[^\n]*\n[\s\S]*?^ {0,3}\2[^\n]*$)/m);
  // split 带两个捕获组：[文本, 代码块, 围栏符号, 文本, ...]
  let out = '';
  for (let i = 0; i < parts.length; i += 3) {
    out += replacer(parts[i]);
    if (i + 1 < parts.length) out += parts[i + 1];
  }
  return out;
};

const MD_IMAGE_RE = /!\[([^\]\n]*)\]\(\s*(<[^>\n]*>|[^)\n]*?)(\s+(?:"[^"\n]*"|'[^'\n]*'))?\s*\)/g;
const HTML_IMG_RE = /(<img\b[^>]*?\bsrc\s*=\s*)(["'])(.*?)\2/gi;
const WIKI_EMBED_RE = /!\[\[([^\]|#\n]+)(?:#[^\]|\n]*)?(?:\|([^\]\n]*))?\]\]/g;
const REF_DEF_RE = /^( {0,3}\[[^\]\n]+\]:[ \t]*)(<[^>\n]+>|\S+)/gm;
const STANDALONE_IMG_RE = /^[ \t]*(<img\b[^>]*>)[ \t]*$/gim;
const attrOf = (tag, name) => (tag.match(new RegExp(`\\b${name}\\s*=\\s*(["'])(.*?)\\1`, 'i')) || [])[2];

const stripAngle = (u) => u.trim().replace(/^<(.*)>$/, '$1').trim();

/**
 * 导入 Markdown：解析并本地化全部配图
 * @param {object} options
 * @param {string} options.markdown - Markdown 原文
 * @param {{find: Function}} options.source - 本地图片来源
 * @param {string} options.uploadDir - 图片保存目录
 * @returns {Promise<{markdown: string, stats: object}>}
 */
const importMarkdown = async ({ markdown, source, uploadDir }) => {
  markdown = markdown.replace(/^\uFEFF/, '');
  const refs = new Set();
  const wikiRefs = new Set();

  replaceOutsideCodeBlocks(markdown, (text) => {
    for (const m of text.matchAll(MD_IMAGE_RE)) refs.add(stripAngle(m[2]));
    for (const m of text.matchAll(HTML_IMG_RE)) refs.add(m[3].trim());
    for (const m of text.matchAll(WIKI_EMBED_RE)) if (isImagePath(m[1].trim())) wikiRefs.add(m[1].trim());
    for (const m of text.matchAll(REF_DEF_RE)) if (isImagePath(stripAngle(m[2]))) refs.add(stripAngle(m[2]));
    return text;
  });

  const stats = { total: 0, imported: 0, missing: [], remoteFailed: [], unsupported: [] };
  const resolved = new Map();

  const resolveRef = async (ref) => {
    if (!ref || ref.startsWith('data:') || ref.startsWith(UPLOAD_URL_PREFIX)) return null;
    stats.total++;
    let data = null;
    let name = ref;
    if (/^(https?:)?\/\//i.test(ref)) {
      try {
        data = await downloadRemoteImage(ref);
      } catch (error) {
        stats.remoteFailed.push(ref);
        return null;
      }
    } else {
      let localRef = ref;
      if (/^file:/i.test(ref)) {
        try { localRef = fileURLToPath(ref); } catch { /* 保持原样 */ }
      } else {
        localRef = ref.replace(/[?#].*$/, '');
      }
      const found = source.find(localRef);
      if (!found) {
        stats.missing.push(ref);
        return null;
      }
      ({ data, name } = found);
    }
    const stored = storeImage(data, uploadDir, path.extname(name.split(/[?#]/)[0]).toLowerCase());
    if (WORD_UNSUPPORTED_EXTS.includes(stored.ext)) stats.unsupported.push(ref);
    stats.imported++;
    return stored.url;
  };

  for (const ref of [...refs, ...wikiRefs]) {
    if (!resolved.has(ref)) resolved.set(ref, await resolveRef(ref));
  }

  const urlFor = (ref) => resolved.get(ref) || null;
  const formatUrl = (url) => (/[\s()]/.test(url) ? `<${url}>` : url);

  const result = replaceOutsideCodeBlocks(markdown, (text) => text
    // 独占一行的 HTML 图片（如 Typora 缩放图片）转为 Markdown 图片，以便导出到 Word
    .replace(STANDALONE_IMG_RE, (all, tag) => {
      const src = attrOf(tag, 'src');
      if (!src) return all;
      const url = urlFor(src.trim()) || src.trim();
      return `![${(attrOf(tag, 'alt') || '').replace(/[[\]]/g, '')}](${formatUrl(url)})`;
    })
    .replace(MD_IMAGE_RE, (all, alt, rawUrl, title = '') => {
      const url = urlFor(stripAngle(rawUrl));
      return url ? `![${alt}](${url}${title})` : all;
    })
    .replace(HTML_IMG_RE, (all, prefix, quote, src) => {
      const url = urlFor(src.trim());
      return url ? `${prefix}${quote}${url}${quote}` : all;
    })
    .replace(WIKI_EMBED_RE, (all, target, alias) => {
      const ref = target.trim();
      const url = urlFor(ref);
      if (url) return `![${alias && !/^\d+(x\d+)?$/.test(alias) ? alias : path.posix.basename(ref, path.extname(ref))}](${url})`;
      return all;
    })
    .replace(REF_DEF_RE, (all, prefix, rawUrl) => {
      const url = urlFor(stripAngle(rawUrl));
      return url ? `${prefix}${formatUrl(url)}` : all;
    })
  );

  return { markdown: result, stats };
};

/**
 * 从磁盘导入 Markdown 文件（桌面端使用）
 */
const importMarkdownFile = async (filePath, uploadDir) => {
  const markdown = fs.readFileSync(filePath, 'utf8');
  const imported = await importMarkdown({
    markdown,
    source: createDirectorySource(path.dirname(filePath)),
    uploadDir
  });
  return { ...imported, fileName: path.basename(filePath) };
};

module.exports = {
  importMarkdown,
  importMarkdownFile,
  createDirectorySource,
  createUploadedSource,
  storeImage,
  isMarkdownPath,
  isImagePath
};
