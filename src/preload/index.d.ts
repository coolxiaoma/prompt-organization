import type { ElectronAPI } from '@electron-toolkit/preload'

interface PromptItem {
  id: string
  title: string
  content: string
  updatedAt: number
}

type ThemeMode = 'light' | 'dark'

interface PasteResult {
  copied: boolean
  pasted: boolean
  message: string
}

interface PromptAPI {
  setIgnoreMouseEvents: (
    ignore: boolean,
    options?: { forward?: boolean }
  ) => Promise<{ ok: boolean; forward: boolean }>
  setExpanded: (expanded: boolean) => Promise<{ ok: boolean }>
  hideWindow: () => Promise<{ ok: boolean }>
  showOrbContextMenu: () => Promise<{ ok: boolean }>
  getWindowPosition: () => Promise<{ x: number; y: number }>
  setWindowPosition: (x: number, y: number) => Promise<{ ok: boolean }>
  getPlatform: () => Promise<NodeJS.Platform>
  getTheme: () => Promise<ThemeMode>
  setTheme: (theme: ThemeMode) => Promise<ThemeMode>
  getPrompts: () => Promise<PromptItem[]>
  savePrompts: (prompts: PromptItem[]) => Promise<PromptItem[]>
  upsertPrompt: (
    input: Omit<PromptItem, 'id' | 'updatedAt'> & { id?: string }
  ) => Promise<PromptItem[]>
  deletePrompt: (id: string) => Promise<PromptItem[]>
  pastePrompt: (text: string) => Promise<PasteResult>
  copyPrompt: (text: string) => Promise<{ ok: boolean }>
}

declare global {
  interface Window {
    electron: ElectronAPI
    api: PromptAPI
  }
}

export {}
