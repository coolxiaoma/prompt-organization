import { ipcMain } from 'electron'
import { pastePrompt } from './clipboard'
import {
  deletePrompt,
  getPrompts,
  getTheme,
  savePrompts,
  setTheme,
  upsertPrompt,
  type PromptItem,
  type ThemeMode
} from './store'
import {
  getPlatform,
  getWindowPosition,
  hideWindow,
  resizeWindow,
  setPassThrough,
  setWindowPosition,
  showOrbContextMenu
} from './window'

export function registerIpc(): void {
  ipcMain.handle(
    'window:set-ignore-mouse',
    (_event, ignore: boolean, options?: { forward?: boolean }) => {
      if (ignore) {
        setPassThrough(true)
      } else {
        setPassThrough(false)
      }
      return { ok: true, forward: options?.forward ?? true }
    }
  )

  ipcMain.handle('window:set-expanded', (_event, expanded: boolean) => {
    resizeWindow(expanded)
    return { ok: true }
  })

  ipcMain.handle('window:get-position', () => getWindowPosition())

  ipcMain.handle('window:set-position', (_event, x: number, y: number) => {
    setWindowPosition(x, y)
    return { ok: true }
  })

  ipcMain.handle('window:get-platform', () => getPlatform())

  ipcMain.handle('window:hide', () => {
    hideWindow()
    return { ok: true }
  })

  ipcMain.handle('window:orb-context-menu', () => {
    showOrbContextMenu()
    return { ok: true }
  })

  ipcMain.handle('store:get-theme', () => getTheme())

  ipcMain.handle('store:set-theme', (_event, theme: ThemeMode) => setTheme(theme))

  ipcMain.handle('store:get-prompts', () => getPrompts())

  ipcMain.handle('store:save-prompts', (_event, prompts: PromptItem[]) => {
    return savePrompts(prompts)
  })

  ipcMain.handle(
    'store:upsert-prompt',
    (_event, input: Omit<PromptItem, 'id' | 'updatedAt'> & { id?: string }) => {
      return upsertPrompt(input)
    }
  )

  ipcMain.handle('store:delete-prompt', (_event, id: string) => {
    return deletePrompt(id)
  })

  ipcMain.handle('prompt:paste', async (_event, text: string) => {
    return pastePrompt(text)
  })

  ipcMain.handle('prompt:copy', async (_event, text: string) => {
    const { clipboard } = await import('electron')
    clipboard.writeText(text)
    return { ok: true }
  })
}
