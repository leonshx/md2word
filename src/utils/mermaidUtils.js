import mermaid from 'mermaid';

// 初始化Mermaid配置
// 关闭 HTML 标签（foreignObject），生成纯 SVG，才能可靠地绘制到 canvas 转为 PNG
mermaid.initialize({
  startOnLoad: false,
  theme: 'default',
  securityLevel: 'loose',
  fontFamily: 'Arial, "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif',
  fontSize: 14,
  logLevel: 'error',
  htmlLabels: false,
  flowchart: { htmlLabels: false },
});

const PIXEL_RATIO = 2;
const RENDER_TIMEOUT_MS = 10000;

/**
 * 获取 SVG 的实际尺寸
 * @param {SVGSVGElement} svgElement
 * @returns {{width: number, height: number}}
 */
const getSvgSize = (svgElement) => {
  const viewBox = (svgElement.getAttribute('viewBox') || '').split(/[\s,]+/).map(Number);
  if (viewBox.length === 4 && viewBox[2] > 0 && viewBox[3] > 0) {
    return { width: viewBox[2], height: viewBox[3] };
  }
  return {
    width: parseFloat(svgElement.getAttribute('width')) || 500,
    height: parseFloat(svgElement.getAttribute('height')) || 300,
  };
};

/**
 * 将SVG字符串绘制为PNG
 * @param {string} svgText - SVG字符串
 * @param {number} width - 宽度（CSS像素）
 * @param {number} height - 高度（CSS像素）
 * @returns {Promise<string>} PNG data URL
 */
const svgToPng = (svgText, width, height) => new Promise((resolve, reject) => {
  const img = new Image();
  const timer = setTimeout(() => reject(new Error('图表渲染超时')), RENDER_TIMEOUT_MS);
  img.onload = () => {
    clearTimeout(timer);
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil(width * PIXEL_RATIO);
    canvas.height = Math.ceil(height * PIXEL_RATIO);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    resolve(canvas.toDataURL('image/png'));
  };
  img.onerror = () => {
    clearTimeout(timer);
    reject(new Error('图片加载失败'));
  };
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
});

/**
 * 将Mermaid代码转换为PNG图片
 * @param {string} mermaidCode - Mermaid语法代码
 * @returns {Promise<{dataUrl: string, width: number, height: number}>} - 包含图片数据和尺寸的对象（尺寸为PNG像素，按2倍渲染）
 */
export const renderMermaidToPng = async (mermaidCode) => {
  try {
    // 验证Mermaid代码
    try {
      await mermaid.parse(mermaidCode);
    } catch (parseError) {
      console.error('Mermaid代码解析失败:', parseError);
      throw new Error(`Mermaid代码格式错误: ${parseError.message}`);
    }

    // 渲染Mermaid图表
    const id = `mermaid-${Math.random().toString(36).substring(2, 10)}`;
    const { svg } = await mermaid.render(id, mermaidCode);

    const svgElement = new DOMParser().parseFromString(svg, 'image/svg+xml').documentElement;
    if (!svgElement || svgElement.nodeName !== 'svg') {
      throw new Error('无法找到渲染后的SVG元素');
    }

    // 设置明确的宽高（Mermaid 默认 width="100%"，作为图片加载时无法确定尺寸）
    const { width, height } = getSvgSize(svgElement);
    svgElement.setAttribute('width', width);
    svgElement.setAttribute('height', height);
    svgElement.style.maxWidth = 'none';

    const dataUrl = await svgToPng(new XMLSerializer().serializeToString(svgElement), width, height);
    return {
      dataUrl,
      width: Math.ceil(width * PIXEL_RATIO),
      height: Math.ceil(height * PIXEL_RATIO),
    };
  } catch (error) {
    console.error('渲染Mermaid图表失败:', error);
    throw new Error(`渲染Mermaid图表失败: ${error.message}`);
  }
};

/**
 * 检查代码块是否是Mermaid流程图
 * @param {string} codeType - 代码块类型
 * @returns {boolean} - 是否是Mermaid流程图
 */
export const isMermaidCode = (codeType) => {
  return codeType && (codeType.toLowerCase() === 'mermaid');
};

/**
 * 从Data URL中提取Base64数据
 * @param {string} dataUrl - Data URL
 * @returns {string} - Base64数据
 */
export const extractBase64FromDataUrl = (dataUrl) => {
  if (!dataUrl || typeof dataUrl !== 'string') {
    throw new Error('无效的Data URL');
  }
  const parts = dataUrl.split(',');
  if (parts.length < 2) {
    throw new Error('Data URL格式错误');
  }
  return parts[1];
}; 