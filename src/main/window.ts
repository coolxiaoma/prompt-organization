import { BrowserWindow, Menu, screen } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { store } from './store'

let win: BrowserWindow | null = null
let appQuitting = false

/** 收起仅留悬浮球；展开 = 面板在图标左侧并排 */
const ORB = 64
/** Apple 风格留白：略加宽面板，便于 13px 字号与药丸按钮并排 */
const PANEL_W = 320
const PANEL_H = 500
const GAP = 8
const COLLAPSED = { width: ORB, height: ORB }
const EXPANDED = { width: PANEL_W + GAP + ORB, height: PANEL_H }

export function getFloatingWindow(): BrowserWindow | null {
  return win
}

export function markAppQuitting(): void {
  appQuitting = true
}

export function createFloatingWindow(): BrowserWindow {
  const saved = store.get('windowBounds')
  const { workArea } = screen.getPrimaryDisplay()

  // 启动默认收起为悬浮球；若有历史坐标则贴在右下角球位
  const width = COLLAPSED.width
  const height = COLLAPSED.height
  const x =
    saved != null
      ? saved.x + saved.width - width
      : workArea.x + workArea.width - width - 24
  const y =
    saved != null
      ? saved.y + saved.height - height
      : workArea.y + workArea.height - height - 24

  const isMac = process.platform === 'darwin'
  const isWin = process.platform === 'win32'

  win = new BrowserWindow({
    width,
    height,
    x,
    y,
    show: false,
    frame: false,
    transparent: true,
    // 关键：否则 macOS/Windows 常残留整块白色矩形底
    backgroundColor: '#00000000',
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    maximizable: false,
    fullscreenable: false,
    // 矩形阴影会像一层白边，关掉后只保留内容自己的视觉
    hasShadow: false,
    focusable: true,
    ...(isMac
      ? {
          // 不用整窗 vibrancy（会给窗口矩形铺一层毛玻璃白底）
          // 毛玻璃改由渲染层 CSS backdrop-filter 只作用在球/面板上
          roundedCorners: true
        }
      : {}),
    // Windows 也不用整窗 acrylic，避免图标外出现白底方块
    ...(process.platform === 'linux' ? { icon } : {}),
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  })

  win.setAlwaysOnTop(true, 'screen-saver')
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
  win.setBackgroundColor('#00000000')

  // 显式去掉可能残留的 vibrancy / 材质
  if (isMac) {
    win.setVibrancy(null)
  }
  if (isWin && typeof win.setBackgroundMaterial === 'function') {
    win.setBackgroundMaterial('none')
  }

  win.on('ready-to-show', () => {
    win?.showInactive()
    setPassThrough(true)
  })

  win.on('close', (event) => {
    if (!appQuitting) {
      event.preventDefault()
      win?.hide()
    }
  })

  win.on('moved', () => {
    if (!win) return
    const bounds = win.getBounds()
    store.set('windowBounds', bounds)
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    win.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    win.loadFile(join(__dirname, '../renderer/index.html'))
  }

  return win
}

/**
 * 鼠标穿透开关
 * enable=true：点击落到背后应用；forward 保证仍能收到 mousemove
 */
export function setPassThrough(enable: boolean): void {
  if (!win) return
  if (enable) {
    win.setIgnoreMouseEvents(true, { forward: true })
  } else {
    win.setIgnoreMouseEvents(false)
  }
}

export function toggleWindowVisibility(): void {
  if (!win) return
  if (win.isVisible()) {
    win.hide()
  } else {
    win.show()
    win.focus()
    setPassThrough(false)
  }
}

export function showWindow(): void {
  if (!win) return
  win.show()
  win.focus()
  setPassThrough(false)
}

export function hideWindow(): void {
  win?.hide()
}

/**
 * 收起/展开：以右下角（悬浮球）为锚点
 * 展开时窗口向左侧长出面板，图标位置视觉上不跳
 */
export function resizeWindow(expanded: boolean): void {
  if (!win) return
  const size = expanded ? EXPANDED : COLLAPSED
  const bounds = win.getBounds()
  const nextX = bounds.x + bounds.width - size.width
  const nextY = bounds.y + bounds.height - size.height

  const display = screen.getDisplayNearestPoint({
    x: bounds.x + bounds.width,
    y: bounds.y + bounds.height
  })
  const area = display.workArea

  win.setBounds({
    x: Math.min(Math.max(nextX, area.x), area.x + area.width - size.width),
    y: Math.min(Math.max(nextY, area.y), area.y + area.height - size.height),
    width: size.width,
    height: size.height
  })
}

/** 悬浮球右键菜单 */
export function showOrbContextMenu(): void {
  if (!win) return

  const menu = Menu.buildFromTemplate([
    {
      label: '关闭悬浮框',
      click: () => {
        hideWindow()
      }
    },
    { type: 'separator' },
    {
      label: '显示 / 隐藏快捷键',
      enabled: false,
      sublabel: '⌘⇧P / Ctrl+Shift+P'
    }
  ])

  menu.popup({ window: win })
}

export function getWindowPosition(): { x: number; y: number } {
  if (!win) return { x: 0, y: 0 }
  const [x, y] = win.getPosition()
  return { x, y }
}

/** 拖动悬浮球时更新位置，并夹在当前显示器 workArea 内 */
export function setWindowPosition(x: number, y: number): void {
  if (!win) return
  const { width, height } = win.getBounds()
  const display = screen.getDisplayNearestPoint({ x, y })
  const area = display.workArea
  const clampedX = Math.min(Math.max(x, area.x), area.x + area.width - width)
  const clampedY = Math.min(Math.max(y, area.y), area.y + area.height - height)
  win.setPosition(Math.round(clampedX), Math.round(clampedY))
}

export function getPlatform(): NodeJS.Platform {
  return process.platform
}
