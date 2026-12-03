/**
 * Markdown 导入服务
 * 职责：导入本地 Markdown 文档并自动读取其中引用的配图
 * 作用：桌面版通过原生文件对话框直接读取磁盘上的配图；网页版将 Markdown 与配图一并上传到后端解析
 */

import { importMarkdownFiles } from './apiService';

const MARKDOWN_EXT_RE = /\.(md|markdown|mdown|mkd|txt)$/i;
const IMAGE_EXT_RE = /\.(png|jpe?g|gif|bmp|tiff?|webp|svg)$/i;

const desktop = typeof window !== 'undefined' ? window.md2wordDesktop : undefined;

export const isDesktopApp = () => Boolean(desktop);

export const isMarkdownFile = (file) => MARKDOWN_EXT_RE.test(file.name);

/**
 * 桌面版：弹出原生文件对话框选择 Markdown 文档
 * @returns {Promise<object|null>} 导入结果，用户取消时返回 null
 */
export const openMarkdownWithDialog = () => desktop.openMarkdown();

/**
 * 订阅桌面版菜单「打开 Markdown」的导入结果
 * @returns {Function} 取消订阅函数
 */
export const onDesktopMarkdownImported = (callback) => (desktop ? desktop.onMarkdownImported(callback) : () => {});

/**
 * 导入一组文件（文件选择框、文件夹选择或拖拽）
 * @param {File[]} files - 包含一个 Markdown 文件及可选的配图文件
 * @returns {Promise<object>} 导入结果
 */
export const importMarkdownFromFiles = async (files) => {
  const mdFiles = files.filter(isMarkdownFile);
  if (mdFiles.length === 0) {
    throw new Error('请选择 Markdown 文件（.md / .markdown）');
  }
  // 优先选择最浅层级的 Markdown 文件作为主文档
  const depth = (f) => (f.webkitRelativePath || f.name).split('/').length;
  const mdFile = mdFiles.sort((a, b) => depth(a) - depth(b))[0];

  // 桌面版可直接从磁盘读取配图
  if (desktop) {
    const filePath = desktop.getPathForFile(mdFile);
    if (filePath) return desktop.importMarkdownFile(filePath);
  }

  const entries = [mdFile, ...files.filter(f => IMAGE_EXT_RE.test(f.name))]
    .map(file => ({ file, path: file.webkitRelativePath || file.name }));
  return importMarkdownFiles(entries);
};
