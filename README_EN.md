# MD2Word - Markdown to Word Formatting Assistant

Disclaimer: This project is for learning and communication purposes only. It is modified and improved based on the [original project](https://github.com/chenningling/MD2Word). Thanks to the original author for the contribution.

[中文](README.md) | [English](README_EN.md)

![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![React](https://img.shields.io/badge/React-19.1.0-blue.svg)
![Node](https://img.shields.io/badge/Node.js-Express-green.svg)

md2word is a powerful **Markdown to Word formatting assistant** with modular architecture design that quickly converts Markdown text into professionally formatted Word documents. It supports advanced features including complex mathematical formulas, image processing, and AI text conversion.

## ✨ Key Highlights

- 🚀 **Modular Architecture** - v2.0.0 refactored with 30-50% performance improvement
- 🧮 **LaTeX Formula Support** - Complete mathematical formula rendering and export
- 🤖 **AI Integration** - Support for multiple AI platforms' text-to-Markdown functionality
- 📱 **Responsive Design** - Adjustable interface layout supporting various screen sizes
- 🎨 **Rich Templates** - Multiple professional formatting templates
- 🔧 **Highly Customizable** - Support for custom templates and detailed formatting settings
- 🎯 **One-step Import** - Drag in or select a Markdown document; the images it references are loaded automatically
- 📦 **Desktop App** - Installers for Linux, Windows and macOS, with built-in image storage and formula conversion services; no server setup required

## Main Features

### 📝 Markdown Editing
- ✅ Support for complete Markdown syntax
- ✅ Real-time syntax highlighting
- ✅ Automatic saving of edited content
- ✅ **Markdown document import**: Import a local `.md` document in one step; images referenced in the document are read and saved automatically
- ✅ **Image processing features**:
  - Support for pasting images from clipboard
  - Support for uploading local images
  - Automatic image size adjustment for optimal display in Word
  - Support for multiple image formats including JPG, PNG, GIF, BMP, TIFF, WEBP
- ✅ **LaTeX Mathematical Formula Support**:
  - Support for inline formulas `$...$` and block formulas `$$...$$`
  - Automatic conversion to Word's OMML format
  - Support for complex formula structures (integrals, summations, matrices, fractions, etc.)
  - Intelligent handling of line-break formatted formulas

### 🤖 AI Text to Markdown Conversion
- ✅ Support for converting plain text to Markdown format using AI
- ✅ Integration with multiple AI platforms (DeepSeek, Kimi, Tongyi Qianwen) with one-click redirection
- ✅ Automatic construction and copying of prompts to clipboard
- ✅ Step-by-step conversion guidance
- ✅ Automatic countdown jump to improve operation efficiency

### 📄 Word Preview and Export
- ✅ Real-time preview of Word formatting effects
- ✅ Support for various format elements (headings, paragraphs, lists, tables, code blocks, etc.)
- ✅ Code block syntax highlighting
- ✅ Mermaid diagram rendering (flowcharts, sequence diagrams, etc.), exported to Word as high-resolution images
- ✅ Export to standard .docx format
- ✅ Support for image export, maintaining image quality and layout
- ✅ **Preview zoom feature**: Adjustable preview area zoom ratio for easy document detail viewing
- ✅ **5-stage export process**: LaTeX processing → Special content processing → Word document creation → Document serialization → Post-processing

### 🎨 Format Settings
- ✅ Multiple preset templates (default style, research paper, legal document, corporate document)
- ✅ Support for customizing and saving templates
- ✅ Adjustable font, font size, line spacing, alignment, indentation and other detailed formatting parameters
- ✅ Page margin settings
- ✅ **Chinese font size system**: Support for professional Chinese typesetting font sizes
- ✅ **Custom template management**: Save, edit and delete custom templates

### 🖥️ Interface Optimization
- ✅ Responsive layout design
- ✅ Adjustable width ratio between editor and preview area
- ✅ Adjustable width of left toolbar and right settings panel
- ✅ Automatic saving of interface layout, restoring previous settings on next open
- ✅ **Markdown syntax learning**: Built-in syntax guide and examples

## 🖥️ Desktop Edition (Local Executable)

The desktop edition is built on Electron. It packages the frontend together with the backend services (image storage, LaTeX formula conversion) into a single local application: **no server deployment, no OSS configuration and no xsltproc installation required**. Editing, importing and exporting Word documents all happen on your machine.

> LaTeX formula rendering in the preview pane loads MathJax from the internet. When offline, formulas will not display in the preview, but formula conversion for Word export is not affected.

### New Feature: Import Markdown Documents with Automatic Image Loading
- Click the **"导入MD" (Import MD)** button at the top right of the editor (or use the menu "文件 → 打开 Markdown…" / `Ctrl+O`) and choose a local `.md` document
- You can also **drag a `.md` file into the editor**, or open a `.md` file with md2word from the command line / "Open with"
- Images referenced in the document are loaded and saved locally automatically, so they display correctly in both the preview and the exported Word document. Supported:
  - Relative paths / absolute paths / `file://` links (including file names with Chinese characters, spaces or URL encoding)
  - `![](image)`, `<img src="...">` (Typora resized images), reference-style `![][id]`, Obsidian `![[image.png]]`
  - Remote images (downloaded locally for more reliable export)
  - WEBP / TIFF images are converted to PNG automatically on export
- Images that are not found, remote images that fail to download, and SVG images that cannot be exported are listed after import
- If the editor already has content, you are asked to confirm before it is replaced
- Images are stored in the `uploads` folder of the application data directory (menu "文件 → 打开图片存储目录"); identical images are de-duplicated automatically

### 📦 Packaging Guide

#### 1. Requirements
- Node.js ≥ 18 (verified with Node.js 26 / npm 11)
- Each platform's installer must be built on that platform: Linux packages on Linux, Windows packages on Windows, macOS packages on macOS
- Packaging needs internet access to download Electron and the packaging tools (about 130 MB the first time, cached afterwards)

#### 2. Install Dependencies
```bash
git clone https://github.com/leonshx/md2word.git
cd md2word
npm install        # legacy-peer-deps is already enabled in the project's .npmrc
```

> npm 11 may block dependency install scripts by default, so the Electron binary is not downloaded (`node_modules/electron/dist` does not exist). In that case run:
> ```bash
> node node_modules/electron/install.js
> ```

> If downloading Electron is slow from mainland China, set mirrors before installing/packaging:
> ```bash
> export ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/
> export ELECTRON_BUILDER_BINARIES_MIRROR=https://npmmirror.com/mirrors/electron-builder-binaries/
> ```

#### 3. Build Packages
| Command | Output (in `dist/`) | Description |
|------|------|------|
| `npm run dist:linux` | `md2word-<version>.AppImage` | Linux single-file executable |
| `npm run dist:win` | `md2word Setup <version>.exe`, `md2word <version>.exe` | Windows installer and portable edition |
| `npm run dist:mac` | `md2word-<version>.dmg` (`md2word-<version>-arm64.dmg` for Apple silicon) | macOS disk image |
| `npm run dist` | Installer for the current platform | — |

Each packaging command first runs `npm run build` to build the frontend and then packages it with electron-builder. `dist/<platform>-unpacked/` contains the unpacked application, which can be run directly for testing. The version number comes from the `version` field in `package.json`, and the packaging configuration lives in the `build` field of `package.json`.

#### 4. Run the Installer
- **Linux**:
  ```bash
  chmod +x md2word-*.AppImage
  ./md2word-*.AppImage              # you can also pass a file to open it directly: ./md2word-*.AppImage document.md
  ```
  If FUSE is reported missing, install `libfuse2` (Ubuntu: `sudo apt install libfuse2`) or run with `--appimage-extract-and-run`.
- **Windows**: Run the installer and follow the wizard (the installation directory can be chosen), or double-click the portable edition. If SmartScreen appears on first launch, click "More info → Run anyway".
- **macOS**: Open the dmg and drag md2word into "Applications". The package is unsigned, so on first launch right-click the app and choose "Open".

#### 5. Development (without packaging)
```bash
npm run build && npm run electron    # run in desktop mode using the build output

# Frontend hot-reload development (two terminals, Linux/macOS)
npm start                            # terminal 1: React dev server at http://localhost:3000
npm run electron:dev                 # terminal 2: Electron window, also starts the backend service on port 3001
```

#### 6. FAQ
- **Error `Cannot read properties of undefined (reading 'handle')` when launching from the terminal of an Electron-based IDE such as VS Code**: the IDE sets the environment variable `ELECTRON_RUN_AS_NODE`. Unset it first: `env -u ELECTRON_RUN_AS_NODE npm run electron`. Launching the installed app directly is not affected.
- **Port**: The built-in service of the desktop edition listens on `127.0.0.1:17321` (a fixed port keeps edited content and custom templates persistent). If the port is occupied, a random port is used instead.
- **Data directory** (edited content, template settings, imported images in `uploads/`):
  - Linux: `~/.config/md2word`
  - Windows: `%APPDATA%\md2word`
  - macOS: `~/Library/Application Support/md2word`
- **Formula conversion stylesheet**: LaTeX formulas are converted to Word formulas by SaxonJS using the precompiled `md2word-api/MML2OMML.sef.json`. If you modify `MML2OMML.XSL`, run `npm run build:xsl` to regenerate it.
- **App icon**: `public/logo512.png` is used; replace it and rebuild the package.

## 🚀 Quick Start (Web Edition)

### 📦 Install Dependencies
```bash
# Clone the project
git clone https://github.com/leonshx/md2word.git
cd md2word

# Install dependencies (frontend and backend service)
npm install

# Only needed if you want to store images on Alibaba Cloud OSS
cd md2word-api && npm install && cd ..
```

### ⚙️ Configure Services

#### 1. Configure OSS Service (Image Storage, Optional)
No configuration is required by default: images are saved in the local `md2word-api/uploads` directory and served by the backend at `/uploads/`. To store images on Alibaba Cloud OSS:

1. Copy `md2word-api/config.js.example` to `md2word-api/config.js`
2. Fill in your Alibaba Cloud OSS configuration in `config.js` (region, bucket, accessKeyId, accessKeySecret)

#### 2. Start Backend API Service
```bash
# Start the backend service (image upload, Markdown import, LaTeX formula conversion)
npm run server
# The service starts at http://localhost:3001; use the PORT environment variable to change the port
```

### 🎯 Start Development Server
```bash
# Start the frontend dev server (/uploads image requests are proxied to the backend on port 3001)
npm start
# The application starts at http://localhost:3000
```

### 🌐 Local Deployment (without the dev server)
```bash
npm run build      # build the frontend
npm run server     # the backend also serves the frontend; open http://localhost:3001
```

## 📖 User Guide

### 🎯 Basic Usage Process
1. **Edit Content**: Enter Markdown formatted text in the left editor
2. **Real-time Preview**: Preview Word formatting effects in real-time on the right
3. **Format Settings**: Click the "排版格式设置" (Format Settings) button in the top right to adjust document format
4. **Export Document**: After editing, click the "导出Word文档" (Export Word Document) button to download the file

### 📂 Import Markdown Documents
1. Click the "导入MD" (Import MD) button at the top right of the editor
2. **Desktop edition**: Choose a `.md` document in the dialog; the images it references are loaded automatically. You can also drag a `.md` file into the editor, or use the menu "文件 → 打开 Markdown…" (`Ctrl+O`)
3. **Web edition**: Choose "选择MD文档及配图文件" (select the Markdown document together with its images), or "选择MD文档所在文件夹" (select the folder containing the document)
4. After import, the number of loaded images and a list of any images that could not be found are shown

### 🤖 AI Text to Markdown Usage Method
1. Click "使用AI转MD" (AI to MD) in the left navigation bar
2. Paste the plain text that needs to be converted into the text box
3. Click any AI platform button (DeepSeek, Kimi, or Tongyi Qianwen)
4. The system will automatically copy the prompt and redirect to the corresponding AI platform
5. Paste the prompt in the AI platform and send
6. Copy the AI-generated Markdown content into the MD2Word editor

### 🖼️ Image Insertion Method
1. **Paste Images**: Copy an image directly, then paste it in the editor (Ctrl+V)
2. **Upload Local Images**: Click the image icon at the top right of the editor and select a local image file
3. **Supported Formats**: JPG, PNG, GIF, BMP, TIFF, WEBP

### 🧮 LaTeX Formula Usage Method
1. **Inline Formulas**: Use `$formula content$` format
2. **Block Formulas**: Use `$$formula content$$` format
3. **Line Break Support**: Formulas can be written across lines, the system will handle them automatically
4. **Complex Structures**: Support for integrals, summations, matrices, fractions and other complex mathematical structures

### 🎨 Format Settings
- Click the "排版格式设置" (Format Settings) button in the top right
- Choose a preset template or customize the format
- Save custom templates for reuse
- Adjust font, font size, line spacing and other parameters for headings, body text, quotes, etc.
- Set page margins and other page properties

## 🛠️ Technology Stack

### Frontend Technologies
| Technology | Version | Purpose |
|------|------|------|
| **React.js** | 19.1.0 | Frontend framework |
| **Ant Design** | 5.26.1 | UI component library |
| **@uiw/react-codemirror** | 4.23.13 | Markdown editor |
| **docx.js** | 9.5.1 | Word document generation |
| **styled-components** | 6.1.19 | Styling |
| **marked** | 15.0.12 | Markdown parsing |
| **Prism.js** | 1.29.0 | Code highlighting |
| **Mermaid** | 11.7.0 | Diagram generation |

### Backend Technologies
| Technology | Version | Purpose |
|------|------|------|
| **Node.js + Express** | 4.21.2 | API server |
| **mathjax-node** | 2.1.1 | LaTeX to MathML |
| **Saxon-JS** | 2.7.0 | MathML to Word formulas (OMML), pure JS, cross-platform |
| **multer** | 1.4.5 | File upload and Markdown import |
| **Alibaba Cloud OSS** | 6.17.1 | Image storage (optional, local storage by default) |

### Desktop Technologies
| Technology | Version | Purpose |
|------|------|------|
| **Electron** | 45.5.0 | Desktop application framework |
| **electron-builder** | 26.0.12 | Building Linux/Windows/macOS installers |

### Architecture Features
- 🏗️ **Modular Design** - v2.0.0 refactored with 12 independent modules
- ⚡ **Performance Optimization** - 30-50% performance improvement
- 🔧 **Maintainability** - Clear module dependency relationships
- 🛡️ **Error Handling** - Comprehensive exception handling mechanisms

## 🎯 Use Cases

- 📚 **Academic Writing** - Convert Markdown format research papers into properly formatted Word documents
- 📋 **Technical Documentation** - Quickly generate technical documents containing code blocks and formulas
- 📊 **Business Reports** - Use preset templates to quickly generate formatted reports
- 🎓 **Educational Materials** - Create teaching documents containing mathematical formulas
- 📝 **Daily Office Work** - Efficient document creation and formatting tool

## 🤝 Contribution Guidelines

Contributions and suggestions are welcome!

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support & Feedback

If you encounter any issues during use or have improvement suggestions, please feel free to:
- 🐛 [Submit an Issue](https://github.com/leonshx/md2word/issues)
- 💬 [Join Discussions](https://github.com/leonshx/md2word/discussions)
- ⭐ [Give the Project a Star](https://github.com/leonshx/md2word)

---

**Developer Information**: This project is built on Create React App. For more information, please refer to the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).
