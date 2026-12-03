/**
 * MD2Word API 应用
 * 职责：创建可复用的 Express 应用（网页版服务器与桌面版共用）
 * 作用：图片上传（本地存储或阿里云 OSS）、Markdown 文档导入（自动读取配图）、LaTeX 公式转换、静态页面托管
 */

const express = require('express');
const multer = require('multer');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const formulaRoutes = require('./routes/formula');
const {
  importMarkdown,
  createUploadedSource,
  storeImage,
  isMarkdownPath
} = require('./services/markdownImporter');

const MAX_FILE_SIZE = 50 * 1024 * 1024;

/**
 * @param {object} options
 * @param {string} options.uploadDir - 本地图片存储目录
 * @param {string} [options.staticDir] - 前端构建产物目录（可选）
 * @param {*} [options.corsOrigin] - CORS 允许来源（可选）
 * @param {object} [options.ossClient] - 阿里云 OSS 客户端（可选，提供时图片上传到 OSS）
 */
const createApp = ({ uploadDir, staticDir, corsOrigin, ossClient }) => {
  const app = express();
  const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: MAX_FILE_SIZE } });

  fs.mkdirSync(uploadDir, { recursive: true });

  if (corsOrigin) app.use(cors({ origin: corsOrigin, credentials: true }));
  app.use(express.json({ limit: '5mb' }));

  // 文件上传API
  app.post('/api/upload', upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: '没有文件上传' });
      }

      if (ossClient) {
        const date = new Date();
        const fileExt = req.file.originalname.split('.').pop().toLowerCase();
        const randomString = Math.random().toString(36).substring(2, 8);
        const fileName = `${Date.now()}-${randomString}.${fileExt}`;
        const result = await ossClient.put(`uploads/${date.getFullYear()}/${date.getMonth() + 1}/${fileName}`, req.file.buffer);
        return res.json({ url: result.url, name: fileName, size: req.file.size });
      }

      const { url } = storeImage(req.file.buffer, uploadDir, path.extname(req.file.originalname).toLowerCase());
      res.json({ url, name: path.basename(url), size: req.file.size });
    } catch (error) {
      console.error('上传失败:', error);
      res.status(500).json({ error: '文件上传失败' });
    }
  });

  // Markdown 导入API：上传 Markdown 文件及其配图，返回图片链接已本地化的 Markdown
  app.post('/api/import-markdown', upload.array('files'), async (req, res) => {
    try {
      const paths = JSON.parse(req.body.paths || '[]');
      const files = (req.files || []).map((f, i) => ({
        relPath: paths[i] || Buffer.from(f.originalname, 'latin1').toString('utf8'),
        data: f.buffer
      }));
      const mdFile = files.find(f => isMarkdownPath(f.relPath));
      if (!mdFile) {
        return res.status(400).json({ error: '未找到 Markdown 文件（.md / .markdown）' });
      }

      const result = await importMarkdown({
        markdown: mdFile.data.toString('utf8'),
        source: createUploadedSource(files.filter(f => f !== mdFile), mdFile.relPath),
        uploadDir
      });
      res.json({ ...result, fileName: path.posix.basename(mdFile.relPath.replace(/\\/g, '/')) });
    } catch (error) {
      console.error('导入 Markdown 失败:', error);
      res.status(500).json({ error: '导入 Markdown 失败' });
    }
  });

  // 健康检查API
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // LaTeX 公式转换路由
  app.use('/api/formula', formulaRoutes);

  // 本地图片
  app.use('/uploads', express.static(uploadDir, { maxAge: '365d', immutable: true }));

  if (staticDir && fs.existsSync(staticDir)) {
    app.use(express.static(staticDir));
  }

  return app;
};

module.exports = { createApp };
