/**
 * MD2Word 桌面版主进程
 * 职责：在本机启动 API 服务（图片存储、Markdown 导入、LaTeX 公式转换）并承载前端界面
 */

const { app, BrowserWindow, Menu, dialog, ipcMain, shell } = require('electron');
const path = require('path');
const { createApp } = require('../md2word-api/app');
const { importMarkdownFile, isMarkdownPath } = require('../md2word-api/services/markdownImporter');

// 固定端口以保证页面来源不变（编辑内容、自定义模板保存在 localStorage 中）
const PREFERRED_PORT = 17321;
const DEV_API_PORT = 3001;
const devStartUrl = process.env.ELECTRON_START_URL;

let mainWindow = null;
let appOrigin = null;
let rendererReady = false;
const pendingFiles = [];

const uploadDir = () => path.join(app.getPath('userData'), 'uploads');

const listen = (expressApp, port) => new Promise((resolve, reject) => {
  const server = expressApp.listen(port, '127.0.0.1', () => resolve(server));
  server.once('error', reject);
});

const startServer = async () => {
  const expressApp = createApp({
    uploadDir: uploadDir(),
    staticDir: path.join(__dirname, '..', 'build'),
    corsOrigin: devStartUrl ? [devStartUrl] : undefined
  });
  const port = devStartUrl ? DEV_API_PORT : PREFERRED_PORT;
  try {
    return (await listen(expressApp, port)).address().port;
  } catch (error) {
    if (error.code !== 'EADDRINUSE' || devStartUrl) throw error;
    console.warn(`[Desktop] 端口 ${port} 被占用，改用随机端口`);
    return (await listen(expressApp, 0)).address().port;
  }
};

const importFile = (filePath) => {
  if (!isMarkdownPath(filePath)) throw new Error('请选择 Markdown 文件（.md / .markdown）');
  return importMarkdownFile(filePath, uploadDir());
};

// 将命令行参数/系统打开的文档推送给界面
const flushPendingFiles = async () => {
  if (!rendererReady || !mainWindow) return;
  while (pendingFiles.length) {
    const filePath = pendingFiles.shift();
    try {
      mainWindow.webContents.send('markdown:imported', await importFile(filePath));
    } catch (error) {
      dialog.showErrorBox('导入失败', `${filePath}\n${error.message}`);
    }
  }
};

const queueFiles = (argv) => {
  pendingFiles.push(...argv.filter(arg => !arg.startsWith('-') && isMarkdownPath(arg)).map(arg => path.resolve(arg)));
  flushPendingFiles();
};

const openMarkdownDialog = async () => {
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
    title: '打开 Markdown 文档',
    properties: ['openFile'],
    filters: [
      { name: 'Markdown', extensions: ['md', 'markdown', 'mdown', 'mkd', 'txt'] },
      { name: '所有文件', extensions: ['*'] }
    ]
  });
  return canceled || !filePaths.length ? null : importFile(filePaths[0]);
};

const openExternal = (url) => {
  if (/^(https?:|mailto:)/i.test(url)) shell.openExternal(url);
};

const buildMenu = () => {
  const isMac = process.platform === 'darwin';
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    ...(isMac ? [{ role: 'appMenu' }] : []),
    {
      label: '文件',
      submenu: [
        {
          label: '打开 Markdown…',
          accelerator: 'CmdOrCtrl+O',
          click: async () => {
            try {
              const result = await openMarkdownDialog();
              if (result) mainWindow.webContents.send('markdown:imported', result);
            } catch (error) {
              dialog.showErrorBox('导入失败', error.message);
            }
          }
        },
        {
          label: '打开图片存储目录',
          click: () => shell.openPath(uploadDir())
        },
        { type: 'separator' },
        isMac ? { role: 'close', label: '关闭' } : { role: 'quit', label: '退出' }
      ]
    },
    {
      label: '编辑',
      submenu: [
        { role: 'undo', label: '撤销' },
        { role: 'redo', label: '重做' },
        { type: 'separator' },
        { role: 'cut', label: '剪切' },
        { role: 'copy', label: '复制' },
        { role: 'paste', label: '粘贴' },
        { role: 'selectAll', label: '全选' }
      ]
    },
    {
      label: '视图',
      submenu: [
        { role: 'reload', label: '重新加载' },
        { role: 'toggleDevTools', label: '开发者工具' },
        { type: 'separator' },
        { role: 'resetZoom', label: '实际大小' },
        { role: 'zoomIn', label: '放大' },
        { role: 'zoomOut', label: '缩小' },
        { type: 'separator' },
        { role: 'togglefullscreen', label: '全屏' }
      ]
    }
  ]));
};

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 960,
    minHeight: 600,
    title: 'md2word快速排版助手',
    icon: path.join(__dirname, '..', 'public', 'logo512.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  // 外部链接（GitHub、AI 平台、邮件等）使用系统浏览器打开
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(appOrigin)) {
      event.preventDefault();
      openExternal(url);
    }
  });
  mainWindow.webContents.on('did-start-loading', () => { rendererReady = false; });
  mainWindow.on('closed', () => { mainWindow = null; });

  mainWindow.loadURL(appOrigin);
};

ipcMain.handle('markdown:open-dialog', () => openMarkdownDialog());
ipcMain.handle('markdown:import-file', (event, filePath) => importFile(filePath));
ipcMain.on('markdown:listener-ready', () => {
  rendererReady = true;
  flushPendingFiles();
});

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', (event, argv) => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
    queueFiles(argv.slice(1));
  });

  // macOS「打开方式」
  app.on('open-file', (event, filePath) => {
    event.preventDefault();
    pendingFiles.push(filePath);
    flushPendingFiles();
  });

  app.whenReady().then(async () => {
    try {
      const port = await startServer();
      appOrigin = devStartUrl || `http://127.0.0.1:${port}`;
    } catch (error) {
      dialog.showErrorBox('MD2Word 启动失败', error.message);
      app.quit();
      return;
    }
    buildMenu();
    createWindow();
    queueFiles(process.argv.slice(app.isPackaged ? 1 : 2));

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
