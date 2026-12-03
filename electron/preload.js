const { contextBridge, ipcRenderer, webUtils } = require('electron');

let importedCallback = null;
ipcRenderer.on('markdown:imported', (event, result) => importedCallback && importedCallback(result));

contextBridge.exposeInMainWorld('md2wordDesktop', {
  // 弹出原生对话框选择 Markdown 文档，自动读取配图
  openMarkdown: () => ipcRenderer.invoke('markdown:open-dialog'),
  // 按磁盘路径导入 Markdown 文档（拖拽导入）
  importMarkdownFile: (filePath) => ipcRenderer.invoke('markdown:import-file', filePath),
  getPathForFile: (file) => webUtils.getPathForFile(file),
  // 菜单「打开」、命令行参数或系统「打开方式」导入的文档
  onMarkdownImported: (callback) => {
    importedCallback = callback;
    ipcRenderer.send('markdown:listener-ready');
    return () => {
      if (importedCallback === callback) importedCallback = null;
    };
  }
});
