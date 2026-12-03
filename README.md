# MD2Word - Markdown转Word排版助手

声明：本项目仅供学习交流使用，在[原项目](https://github.com/chenningling/MD2Word)基础上进行了一些修改和优化，感谢原作者的贡献。

[中文](README.md) | [English](README_EN.md)

![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![React](https://img.shields.io/badge/React-19.1.0-blue.svg)
![Node](https://img.shields.io/badge/Node.js-Express-green.svg)

md2word是一款功能强大的**Markdown转Word排版助手**，采用模块化架构设计，能够将Markdown文本快速转换为规范排版的Word文档。支持复杂的数学公式、图片处理、AI文本转换等高级功能。

## ✨ 核心亮点

- 🚀 **模块化架构** - v2.0.0重构，性能提升30-50%
- 🧮 **LaTeX公式支持** - 完整的数学公式渲染和导出
- 🤖 **AI集成** - 支持多个AI平台的文本转Markdown功能
- 📱 **响应式设计** - 可调整的界面布局，支持多种屏幕尺寸
- 🎨 **丰富模板** - 预设多种专业排版模板
- 🔧 **高度可定制** - 支持自定义模板和详细排版设置
- 🎯 **一键拖入** - 支持拖拽或选择MD文档直接导入，自动读取文档中的配图
- 📦 **桌面应用** - 提供Linux、Windows、macOS平台的安装包，内置图片存储与公式转换服务，无需配置服务器

## 主要功能

### 📝 Markdown编辑
- ✅ 支持完整的Markdown语法
- ✅ 实时语法高亮显示
- ✅ 自动保存编辑内容
- ✅ **导入Markdown文档**：一键导入本地 `.md` 文档，自动读取并保存文档中引用的配图
- ✅ **图片处理功能**：
  - 支持粘贴剪贴板中的图片
  - 支持上传本地图片
  - 自动调整图片尺寸，优化在Word中的显示效果
  - 支持JPG、PNG、GIF、BMP、TIFF、WEBP等多种图片格式
- ✅ **LaTeX数学公式支持**：
  - 支持行内公式 `$...$` 和块级公式 `$$...$$`
  - 自动转换为Word的OMML格式
  - 支持复杂公式结构（积分、求和、矩阵、分数等）
  - 智能处理换行格式的公式

### 🤖 AI文本转Markdown
- ✅ 支持将普通文本通过AI转换为Markdown格式
- ✅ 集成多个AI平台（DeepSeek、Kimi、通义千问）的一键跳转
- ✅ 自动构建并复制提示词到剪贴板
- ✅ 提供转换步骤引导
- ✅ 支持自动倒计时跳转，提升操作效率

### 📄 Word预览与导出
- ✅ 实时预览Word排版效果
- ✅ 支持多种格式元素（标题、段落、列表、表格、代码块等）
- ✅ 代码块语法高亮
- ✅ 支持Mermaid图表渲染（流程图、时序图等），导出Word时自动转为高清图片
- ✅ 导出为标准的.docx格式文件
- ✅ 支持图片导出，保持图片质量和布局
- ✅ **预览缩放功能**：可调整预览区域的缩放比例，方便查看文档细节
- ✅ **5阶段导出流程**：LaTeX处理 → 特殊内容处理 → Word文档创建 → 文档序列化 → 后处理

### 🎨 排版格式设置
- ✅ 提供多种预设模板（默认样式、研究论文、法律文书、公司公文）
- ✅ 支持自定义和保存模板
- ✅ 可调整字体、字号、行间距、对齐方式、缩进等详细排版参数
- ✅ 支持页面边距设置
- ✅ **中文字号系统**：支持初号、小初、一号、小一等中文专业排版字号
- ✅ **自定义模板管理**：可保存、编辑和删除自定义模板

### 🖥️ 界面优化
- ✅ 响应式布局设计
- ✅ 可调整编辑器与预览区域宽度比例
- ✅ 可调整左侧工具栏和右侧设置面板的宽度
- ✅ 界面布局自动保存，下次打开恢复上次设置
- ✅ **Markdown语法学习**：内置语法指南和示例

## 🖥️ 桌面版（本地可执行应用）

桌面版基于 Electron，将前端界面与后端服务（图片存储、LaTeX 公式转换）打包为一个本地应用，**无需部署服务器、无需配置 OSS、无需安装 xsltproc**，编辑、导入与导出 Word 均在本机完成。

> 预览区的 LaTeX 公式渲染需要联网加载 MathJax；离线时预览中的公式无法显示，但导出 Word 的公式转换不受影响。

### 新增功能：导入 Markdown 文档，自动读取配图
- 点击编辑器右上角「**导入MD**」按钮（或菜单「文件 → 打开 Markdown…」/ `Ctrl+O`），选择本地 `.md` 文档
- 也可以直接把 `.md` 文件**拖入编辑器**，或在命令行/「打开方式」中用 md2word 打开 `.md` 文件
- 自动读取文档中引用的配图并保存到本地，预览和导出 Word 时均可正常显示，支持：
  - 相对路径 / 绝对路径 / `file://` 链接（含中文、空格、URL 编码的文件名）
  - `![](图片)`、`<img src="...">`（Typora 缩放图片）、引用式 `![][id]`、Obsidian `![[图片.png]]`
  - 网络图片（自动下载到本地，导出更稳定）
  - WEBP / TIFF 图片导出时自动转为 PNG
- 未找到的图片、下载失败的网络图片、无法导出的 SVG 图片会在导入后列出提示
- 编辑器已有内容时，导入前会提示确认是否替换
- 图片保存在应用数据目录下的 `uploads` 中（菜单「文件 → 打开图片存储目录」），相同图片自动去重

### 📦 打包说明

#### 1. 环境要求
- Node.js ≥ 18（已在 Node.js 26 / npm 11 下验证）
- 各平台安装包需要在对应系统上打包：Linux 包在 Linux 上、Windows 包在 Windows 上、macOS 包在 macOS 上
- 打包过程需要联网下载 Electron 及打包工具（首次约 130 MB，之后使用缓存）

#### 2. 安装依赖
```bash
git clone https://github.com/leonshx/md2word.git
cd md2word
npm install        # 项目 .npmrc 已启用 legacy-peer-deps，无需额外参数
```

> npm 11 默认可能拦截依赖的安装脚本，导致 Electron 本体未下载（`node_modules/electron/dist` 不存在）。此时手动执行：
> ```bash
> node node_modules/electron/install.js
> ```

> 国内网络下载 Electron 较慢时，可先设置镜像再安装/打包：
> ```bash
> export ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
> export ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/
> ```

#### 3. 打包
| 命令 | 产物（位于 `dist/` 目录） | 说明 |
|------|------|------|
| `npm run dist:linux` | `md2word-<版本>.AppImage` | Linux 单文件可执行程序 |
| `npm run dist:win` | `md2word Setup <版本>.exe`、`md2word <版本>.exe` | Windows 安装包、免安装便携版 |
| `npm run dist:mac` | `md2word-<版本>.dmg`（Apple 芯片为 `md2word-<版本>-arm64.dmg`） | macOS 安装镜像 |
| `npm run dist` | 当前系统对应的安装包 | — |

每个打包命令都会先执行 `npm run build` 构建前端，再由 electron-builder 打包。`dist/<平台>-unpacked/` 为未压缩的应用目录，可直接运行用于测试。版本号取自 `package.json` 的 `version` 字段，打包配置位于 `package.json` 的 `build` 字段。

#### 4. 运行安装包
- **Linux**：
  ```bash
  chmod +x md2word-*.AppImage
  ./md2word-*.AppImage              # 也可附带文件路径直接打开：./md2word-*.AppImage 文档.md
  ```
  如提示缺少 FUSE，请安装 `libfuse2`（Ubuntu：`sudo apt install libfuse2`），或使用 `--appimage-extract-and-run` 参数运行。
- **Windows**：运行安装包按向导安装（可选择安装目录），或直接双击便携版运行。首次运行如出现 SmartScreen 提示，点击「更多信息 → 仍要运行」。
- **macOS**：打开 dmg 将 md2word 拖入「应用程序」。安装包未签名，首次打开需右键点击应用选择「打开」。

#### 5. 开发调试（不打包）
```bash
npm run build && npm run electron    # 使用构建产物以桌面模式运行

# 前端热更新调试（两个终端，适用于 Linux/macOS）
npm start                            # 终端1：React 开发服务器 http://localhost:3000
npm run electron:dev                 # 终端2：Electron 窗口，同时在 3001 端口启动后端服务
```

#### 6. 常见问题
- **从 VS Code 等基于 Electron 的 IDE 终端启动时报错 `Cannot read properties of undefined (reading 'handle')`**：IDE 设置了环境变量 `ELECTRON_RUN_AS_NODE`，请先取消：`env -u ELECTRON_RUN_AS_NODE npm run electron`。直接双击安装包运行不受影响。
- **端口**：桌面版内置服务固定监听 `127.0.0.1:17321`（以保证编辑内容与自定义模板能够持久保存），端口被占用时自动改用随机端口。
- **数据目录**（编辑内容、模板设置、导入的图片 `uploads/`）：
  - Linux：`~/.config/md2word`
  - Windows：`%APPDATA%\md2word`
  - macOS：`~/Library/Application Support/md2word`
- **公式转换样式表**：LaTeX 公式通过 SaxonJS 执行预编译的 `md2word-api/MML2OMML.sef.json` 转换为 Word 公式。如修改了 `MML2OMML.XSL`，请执行 `npm run build:xsl` 重新生成。
- **应用图标**：使用 `public/logo512.png`，替换该文件后重新打包即可。

## 🚀 快速开始（网页版）

### 📦 安装依赖
```bash
# 克隆项目
git clone https://github.com/leonshx/md2word.git
cd md2word

# 安装依赖（包含前端与后端服务所需依赖）
npm install

# 仅在需要使用阿里云OSS存储图片时，安装后端独立依赖
cd md2word-api && npm install && cd ..
```

### ⚙️ 配置服务

#### 1. 配置OSS服务（图片存储，可选）
默认无需任何配置：图片保存在 `md2word-api/uploads` 本地目录，并由后端服务通过 `/uploads/` 地址提供访问。如需使用阿里云OSS存储图片：

1. 复制`md2word-api/config.js.example`为`md2word-api/config.js`
2. 在`config.js`中填入您的阿里云OSS配置信息（region、bucket、accessKeyId、accessKeySecret）

#### 2. 启动后端API服务
```bash
# 启动后端服务（图片上传、Markdown导入、LaTeX公式转换）
npm run server
# 服务将在 http://localhost:3001 启动，可通过环境变量 PORT 修改端口
```

### 🎯 启动开发服务器
```bash
# 启动前端开发服务器（/uploads 图片请求会自动代理到 3001 端口的后端服务）
npm start
# 应用将在 http://localhost:3000 启动
```

### 🌐 本地部署（不使用开发服务器）
```bash
npm run build      # 构建前端
npm run server     # 后端服务同时托管前端页面，访问 http://localhost:3001
```

## 📖 使用指南

### 🎯 基本使用流程
1. **编辑内容**：在左侧编辑器中输入Markdown格式的文本
2. **实时预览**：在右侧实时预览Word排版效果
3. **格式设置**：点击右上角「排版格式设置」按钮调整文档格式
4. **导出文档**：完成编辑后，点击「导出Word文档」按钮下载文件

### 📂 导入Markdown文档
1. 点击编辑器右上角的「导入MD」按钮
2. **桌面版**：在弹出的对话框中选择 `.md` 文档，文档中引用的配图会被自动读取；也可直接把 `.md` 文件拖入编辑器，或使用菜单「文件 → 打开 Markdown…」（`Ctrl+O`）
3. **网页版**：选择「选择MD文档及配图文件」（同时选中MD文档与其配图），或选择「选择MD文档所在文件夹」
4. 导入完成后会提示读取到的配图数量，以及未找到的图片列表

### 🤖 AI文本转Markdown使用方法
1. 点击左侧导航栏的「使用AI转MD」
2. 在文本框中粘贴需要转换的普通文本
3. 点击任一AI平台按钮（DeepSeek、Kimi或通义千问）
4. 系统会自动复制提示词并跳转到对应AI平台
5. 在AI平台中粘贴提示词并发送
6. 复制AI生成的Markdown内容到MD2Word的编辑器中

### 🖼️ 图片插入方法
1. **粘贴图片**：直接复制图片，然后在编辑器中粘贴（Ctrl+V）
2. **上传本地图片**：点击编辑器右上角的图片图标，选择本地图片文件
3. **支持的格式**：JPG、PNG、GIF、BMP、TIFF、WEBP

### 🧮 LaTeX公式使用方法
1. **行内公式**：使用 `$公式内容$` 格式
2. **块级公式**：使用 `$$公式内容$$` 格式
3. **支持换行**：公式可以跨行书写，系统会自动处理
4. **复杂结构**：支持积分、求和、矩阵、分数等复杂数学结构

### 🎨 排版设置
- 点击右上角「排版格式设置」按钮
- 选择预设模板或自定义格式
- 可以保存自定义模板以便重复使用
- 调整标题、正文、引用等元素的字体、字号、行间距等参数
- 设置页面边距和其他页面属性

## 🛠️ 技术栈

### 前端技术
| 技术 | 版本 | 用途 |
|------|------|------|
| **React.js** | 19.1.0 | 前端框架 |
| **Ant Design** | 5.26.1 | UI组件库 |
| **@uiw/react-codemirror** | 4.23.13 | Markdown编辑器 |
| **docx.js** | 9.5.1 | Word文档生成 |
| **styled-components** | 6.1.19 | 样式处理 |
| **marked** | 15.0.12 | Markdown解析 |
| **Prism.js** | 1.29.0 | 代码高亮 |
| **Mermaid** | 11.7.0 | 流程图生成 |

### 后端技术
| 技术 | 版本 | 用途 |
|------|------|------|
| **Node.js + Express** | 4.21.2 | API服务器 |
| **mathjax-node** | 2.1.1 | LaTeX转MathML |
| **Saxon-JS** | 2.7.0 | MathML转Word公式（OMML），纯JS实现，跨平台 |
| **multer** | 1.4.5 | 文件上传与Markdown导入 |
| **阿里云OSS** | 6.17.1 | 图片存储（可选，默认本地存储） |

### 桌面端技术
| 技术 | 版本 | 用途 |
|------|------|------|
| **Electron** | 45.5.0 | 桌面应用框架 |
| **electron-builder** | 26.0.12 | 打包Linux/Windows/macOS安装包 |

### 架构特点
- 🏗️ **模块化设计** - v2.0.0重构，12个独立模块
- ⚡ **性能优化** - 30-50%性能提升
- 🔧 **可维护性** - 清晰的模块依赖关系
- 🛡️ **错误处理** - 完善的异常处理机制

## 🎯 使用场景

- 📚 **学术写作** - 将Markdown格式的研究论文转换为规范Word文档
- 📋 **技术文档** - 快速生成包含代码块、公式的技术文档  
- 📊 **商务报告** - 使用预设模板快速生成格式化报告
- 🎓 **教学材料** - 制作包含数学公式的教学文档
- 📝 **日常办公** - 高效的文档创建和格式化工具

## 🤝 贡献指南

欢迎贡献代码或提出建议！

1. Fork 本仓库
2. 创建您的特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交您的更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开一个 Pull Request

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 📞 支持与反馈

如果您在使用过程中遇到问题或有改进建议，欢迎：
- 🐛 [提交 Issue](https://github.com/leonshx/md2word/issues)
- 💬 [参与讨论](https://github.com/leonshx/md2word/discussions)
- ⭐ [给项目点赞](https://github.com/leonshx/md2word)

---

**开发者信息**: 本项目基于 Create React App 构建，详细信息请参考 [Create React App 文档](https://facebook.github.io/create-react-app/docs/getting-started)。
