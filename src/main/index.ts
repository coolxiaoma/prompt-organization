import { app } from 'electron'
import { electronApp, optimizer } from '@electron-toolkit/utils'
import { registerIpc } from './ipc'
import { registerShortcuts, unregisterShortcuts } from './shortcuts'
import {
  createFloatingWindow,
  getFloatingWindow,
  markAppQuitting
} from './window'

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.prompt.organization')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  registerIpc()
  createFloatingWindow()
  registerShortcuts()

  app.on('activate', () => {
    const existing = getFloatingWindow()
    if (!existing) {
      createFloatingWindow()
      return
    }
    if (!existing.isVisible()) {
      existing.show()
    }
  })
})

app.on('before-quit', () => {
  markAppQuitting()
  unregisterShortcuts()
})

app.on('will-quit', () => {
  unregisterShortcuts()
})

// 悬浮窗常驻：隐藏不等于退出（macOS 从 Dock 退出 / Cmd+Q）
app.on('window-all-closed', () => {
  // no-op：保持进程以便全局快捷键继续工作
})
