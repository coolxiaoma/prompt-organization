# Prompt 悬浮收纳

Electron 独立桌面应用：全局置顶悬浮窗，快速管理并一键注入 AI 提示词。

在写 Prompt / Chat / IDE 时随时唤起面板，搜索、复制或一键粘贴到当前输入框，不必来回切换窗口。
[效果图](./public/img/效果图.png)
## 功能

- **悬浮球**：Always On Top、Skip Taskbar；单击展开/收起，拖动挪位，右键关闭窗口
- **鼠标穿透**：空白区域点击穿透到背后应用；按钮与面板可正常点击
- **提示词库**：新增、搜索、复制、删除；本地 JSON 持久化（`userData/prompts-store.json`）
- **一键注入**：写入剪贴板并模拟粘贴（macOS 需授予辅助功能权限）
- **浅色 / 深色**主题切换
- **全局快捷键**显示 / 隐藏悬浮窗

## 截图

运行 `npm run dev` 后，桌面右下角会出现悬浮球 `P`，单击即可展开提示词面板。

## 环境要求

- Node.js **≥ 20.19**（推荐 22，仓库已放 `.nvmrc`）
- 包管理器：npm（仓库含 `pnpm-lock.yaml` 时也可用 pnpm）
- macOS / Windows / Linux

## 快速开始

```bash
# 使用推荐 Node 版本
nvm use

# 安装依赖
npm install

# 启动开发模式
npm run dev
```

启动后可用快捷键唤起 / 隐藏悬浮窗。

### macOS 权限

若使用「一键注入 / 粘贴」：

1. 打开 **系统设置 → 隐私与安全性 → 辅助功能**
2. 允许本应用（开发时为 Electron / 打包后的「Prompt 悬浮收纳」）控制电脑

## 快捷键

| 操作 | macOS | Windows / Linux |
|------|--------|-----------------|
| 显示 / 隐藏悬浮窗 | `⌘⇧P` | `Ctrl+Shift+P` |

悬浮球交互：

| 操作 | 说明 |
|------|------|
| 单击 | 展开 / 收起面板 |
| 拖动 | 移动窗口位置 |
| 右键 | 关闭窗口 |

## 常用脚本

```bash
npm run dev          # 开发
npm run build        # 类型检查 + 打包主进程 / 渲染进程
npm run build:mac    # macOS 安装包
npm run build:win    # Windows 安装包
npm run build:linux  # Linux 安装包
npm run lint         # ESLint
npm run typecheck    # TypeScript 检查
```

## 技术栈

- [Electron](https://www.electronjs.org/) + [electron-vite](https://electron-vite.org/)
- React 19 + TypeScript
- Tailwind CSS 4
- electron-builder 打包

## 目录结构

```text
src/
  main/       # 窗口、快捷键、IPC、本地存储、剪贴板粘贴
  preload/    # contextBridge 暴露安全 API
  renderer/   # React 悬浮窗 UI
resources/    # 应用图标等资源
```

## License

MIT
