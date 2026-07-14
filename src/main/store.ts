import { app } from 'electron'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export interface PromptItem {
  id: string
  title: string
  content: string
  updatedAt: number
}

export type ThemeMode = 'light' | 'dark'

interface StoreData {
  prompts: PromptItem[]
  windowBounds: { x: number; y: number; width: number; height: number } | null
  theme: ThemeMode
}

const defaultPrompts: PromptItem[] = [
  {
    id: 'seed-1',
    title: '角色设定 · 全栈架构师',
    content:
      '你现在是一位拥有 10 年经验的资深全栈工程师和 UI/UX 设计专家，精通 Electron 桌面端应用开发。请用清晰结构回答我的问题。',
    updatedAt: Date.now()
  },
  {
    id: 'seed-2',
    title: '代码审查',
    content:
      '请审查以下代码：指出潜在 bug、性能问题与可维护性改进，按严重程度排序，并给出简洁改法。',
    updatedAt: Date.now()
  },
  {
    id: 'seed-3',
    title: '总结提炼',
    content: '请用中文把下面内容总结为 3 条要点，每条不超过 30 字，并给出一句可执行下一步。',
    updatedAt: Date.now()
  }
]

function getStorePath(): string {
  const dir = app.getPath('userData')
  if (!existsSync(dir)) {
    mkdirSync(dir, { recursive: true })
  }
  return join(dir, 'prompts-store.json')
}

function readStore(): StoreData {
  const file = getStorePath()
  if (!existsSync(file)) {
    const initial: StoreData = {
      prompts: defaultPrompts,
      windowBounds: null,
      theme: 'light'
    }
    writeFileSync(file, JSON.stringify(initial, null, 2), 'utf-8')
    return initial
  }

  try {
    const raw = JSON.parse(readFileSync(file, 'utf-8')) as Partial<StoreData>
    return {
      prompts: Array.isArray(raw.prompts) ? raw.prompts : defaultPrompts,
      windowBounds: raw.windowBounds ?? null,
      theme: raw.theme === 'dark' ? 'dark' : 'light'
    }
  } catch {
    return { prompts: defaultPrompts, windowBounds: null, theme: 'light' }
  }
}

function writeStore(data: StoreData): void {
  writeFileSync(getStorePath(), JSON.stringify(data, null, 2), 'utf-8')
}

export const store = {
  get<K extends keyof StoreData>(key: K): StoreData[K] {
    return readStore()[key]
  },
  set<K extends keyof StoreData>(key: K, value: StoreData[K]): void {
    const data = readStore()
    data[key] = value
    writeStore(data)
  }
}

export function getPrompts(): PromptItem[] {
  return store.get('prompts')
}

export function savePrompts(prompts: PromptItem[]): PromptItem[] {
  store.set('prompts', prompts)
  return prompts
}

export function upsertPrompt(
  input: Omit<PromptItem, 'id' | 'updatedAt'> & { id?: string }
): PromptItem[] {
  const prompts = getPrompts()
  const now = Date.now()

  if (input.id) {
    const index = prompts.findIndex((item) => item.id === input.id)
    if (index >= 0) {
      prompts[index] = {
        ...prompts[index],
        title: input.title,
        content: input.content,
        updatedAt: now
      }
      return savePrompts(prompts)
    }
  }

  prompts.unshift({
    id: `p-${now}-${Math.random().toString(36).slice(2, 8)}`,
    title: input.title,
    content: input.content,
    updatedAt: now
  })
  return savePrompts(prompts)
}

export function deletePrompt(id: string): PromptItem[] {
  return savePrompts(getPrompts().filter((item) => item.id !== id))
}

export function getTheme(): ThemeMode {
  return store.get('theme')
}

export function setTheme(theme: ThemeMode): ThemeMode {
  store.set('theme', theme)
  return theme
}
