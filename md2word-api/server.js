const fs = require('fs');
const path = require('path');
const { createApp } = require('./app');

// 配置文件可选：未提供 OSS 配置时图片保存在本地 uploads 目录
const config = fs.existsSync(path.join(__dirname, 'config.js')) ? require('./config') : {};
const port = process.env.PORT || config.port || 3001;
const useOss = config.accessKeyId && !String(config.accessKeyId).startsWith('your-');

let ossClient = null;
if (useOss) {
  const OSS = require('ali-oss');
  // OSS客户端配置（安全存储在服务器端）
  ossClient = new OSS({
    region: config.region,
    bucket: config.bucket,
    accessKeyId: config.accessKeyId,
    accessKeySecret: config.accessKeySecret,
    secure: true
  });
}

const app = createApp({
  uploadDir: path.join(__dirname, 'uploads'),
  staticDir: path.join(__dirname, '..', 'build'),
  corsOrigin: config.corsOrigin || ['http://localhost:3000', 'http://127.0.0.1:3000'],
  ossClient
});

app.listen(port, () => {
  console.log(`服务运行在端口 ${port}`);
  console.log(useOss ? `OSS配置: 区域=${config.region}, Bucket=${config.bucket}` : '图片存储: 本地 uploads 目录');
  console.log(`CORS允许来源: ${config.corsOrigin || 'localhost:3000'}`);
});
