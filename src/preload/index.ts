import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

export interface PromptItem {
  id: string
  title: string
  content: string
  updatedAt: number
}

export type ThemeMode = 'light' | 'dark'

export interface PasteResult {
  copied: boolean
  pasted: boolean
  message: string
}

const api = {
  setIgnoreMouseEvents: (ignore: boolean, options?: { forward?: boolean }) =>
    ipcRenderer.invoke('window:set-ignore-mouse', ignore, options),
  setExpanded: (expanded: boolean) => ipcRenderer.invoke('window:set-expanded', expanded),
  hideWindow: (): Promise<{ ok: boolean }> => ipcRenderer.invoke('window:hide'),
  showOrbContextMenu: (): Promise<{ ok: boolean }> =>
    ipcRenderer.invoke('window:orb-context-menu'),
  getWindowPosition: (): Promise<{ x: number; y: number }> =>
    ipcRenderer.invoke('window:get-position'),
  setWindowPosition: (x: number, y: number): Promise<{ ok: boolean }> =>
    ipcRenderer.invoke('window:set-position', x, y),
  getPlatform: (): Promise<NodeJS.Platform> => ipcRenderer.invoke('window:get-platform'),
  getTheme: (): Promise<ThemeMode> => ipcRenderer.invoke('store:get-theme'),
  setTheme: (theme: ThemeMode): Promise<ThemeMode> =>
    ipcRenderer.invoke('store:set-theme', theme),
  getPrompts: (): Promise<PromptItem[]> => ipcRenderer.invoke('store:get-prompts'),
  savePrompts: (prompts: PromptItem[]): Promise<PromptItem[]> =>
    ipcRenderer.invoke('store:save-prompts', prompts),
  upsertPrompt: (
    input: Omit<PromptItem, 'id' | 'updatedAt'> & { id?: string }
  ): Promise<PromptItem[]> => ipcRenderer.invoke('store:upsert-prompt', input),
  deletePrompt: (id: string): Promise<PromptItem[]> =>
    ipcRenderer.invoke('store:delete-prompt', id),
  pastePrompt: (text: string): Promise<PasteResult> =>
    ipcRenderer.invoke('prompt:paste', text),
  copyPrompt: (text: string): Promise<{ ok: boolean }> =>
    ipcRenderer.invoke('prompt:copy', text)
}

if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-expect-error fallback when contextIsolation is disabled
  window.electron = electronAPI
  // @ts-expect-error fallback when contextIsolation is disabled
  window.api = api
}
