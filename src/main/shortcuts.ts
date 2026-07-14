import { globalShortcut } from 'electron'
import { toggleWindowVisibility } from './window'

const TOGGLE_ACCELERATOR = 'CommandOrControl+Shift+P'

export function registerShortcuts(): void {
  const ok = globalShortcut.register(TOGGLE_ACCELERATOR, () => {
    toggleWindowVisibility()
  })

  if (!ok) {
    console.warn(`[shortcuts] 注册失败，可能被占用: ${TOGGLE_ACCELERATOR}`)
  } else {
    console.log(`[shortcuts] 已注册: ${TOGGLE_ACCELERATOR}`)
  }
}

export function unregisterShortcuts(): void {
  globalShortcut.unregisterAll()
}
