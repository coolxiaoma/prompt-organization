import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

interface PromptItem {
  id: string
  title: string
  content: string
  updatedAt: number
}

type ThemeMode = 'light' | 'dark'

function Interactive({
  children,
  className = '',
  style
}: {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}): React.JSX.Element {
  const enableHit = useCallback(() => {
    void window.api.setIgnoreMouseEvents(false)
  }, [])

  const enablePassThrough = useCallback(() => {
    void window.api.setIgnoreMouseEvents(true, { forward: true })
  }, [])

  return (
    <div
      className={className}
      style={style}
      onMouseEnter={enableHit}
      onMouseLeave={enablePassThrough}
    >
      {children}
    </div>
  )
}

function SearchIcon(): React.JSX.Element {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="5.25" stroke="currentColor" strokeWidth="1.5" />
      <path d="M11 11l3.25 3.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function SunIcon(): React.JSX.Element {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M8 1.5v1.2M8 13.3v1.2M1.5 8h1.2M13.3 8h1.2M3.2 3.2l.85.85M12 12l.85.85M12.95 3.2l-.85.85M3.95 12l-.85.85"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

function MoonIcon(): React.JSX.Element {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M13.5 9.2A5.5 5.5 0 1 1 6.8 2.5 4.4 4.4 0 0 0 13.5 9.2Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function PlusIcon(): React.JSX.Element {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}

function CheckIcon(): React.JSX.Element {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3.5 8.5l3 3 6-7"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ChevronLeftIcon(): React.JSX.Element {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M10 3.5L5.5 8 10 12.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ChevronRightIcon(): React.JSX.Element {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M6 3.5L10.5 8 6 12.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function formatUpdatedAt(ts: number): string {
  try {
    return new Intl.DateTimeFormat('zh-CN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(ts))
  } catch {
    return ''
  }
}

/** 悬浮球：单击开关列表，拖动挪位，右键关闭窗口 */
function FloatingOrb({
  expanded,
  onToggle
}: {
  expanded: boolean
  onToggle: () => void
}): React.JSX.Element {
  const draggingRef = useRef(false)
  const movedRef = useRef(false)
  const startRef = useRef({ screenX: 0, screenY: 0, winX: 0, winY: 0 })

  const onPointerDown = async (e: React.PointerEvent<HTMLButtonElement>): Promise<void> => {
    if (e.button !== 0) return

    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    draggingRef.current = true
    movedRef.current = false

    await window.api.setIgnoreMouseEvents(false)
    const pos = await window.api.getWindowPosition()
    startRef.current = {
      screenX: e.screenX,
      screenY: e.screenY,
      winX: pos.x,
      winY: pos.y
    }
  }

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>): void => {
    if (!draggingRef.current) return

    const dx = e.screenX - startRef.current.screenX
    const dy = e.screenY - startRef.current.screenY
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      movedRef.current = true
    }

    void window.api.setWindowPosition(startRef.current.winX + dx, startRef.current.winY + dy)
  }

  const onPointerUp = (e: React.PointerEvent<HTMLButtonElement>): void => {
    if (!draggingRef.current) return
    draggingRef.current = false

    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      // ignore
    }

    if (!movedRef.current) {
      onToggle()
    }
  }

  const onContextMenu = (e: React.MouseEvent): void => {
    e.preventDefault()
    e.stopPropagation()
    void window.api.setIgnoreMouseEvents(false)
    void window.api.showOrbContextMenu()
  }

  return (
    <Interactive className="flex h-16 w-16 shrink-0 items-end justify-center pb-0.5">
      <button
        type="button"
        onPointerDown={(e) => void onPointerDown(e)}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onContextMenu={onContextMenu}
        className={`glass-orb orb-button size-12 cursor-grab rounded-full active:cursor-grabbing ${
          expanded ? 'is-expanded' : ''
        }`}
        title="单击开/关列表 · 拖动移动 · 右键关闭"
        aria-label={expanded ? '收起提示词面板' : '展开提示词面板'}
        aria-expanded={expanded}
      >
        <span className="orb-glyph">P</span>
      </button>
    </Interactive>
  )
}

export default function App(): React.JSX.Element {
  const [expanded, setExpanded] = useState(false)
  const [theme, setTheme] = useState<ThemeMode>('light')
  const [prompts, setPrompts] = useState<PromptItem[]>([])
  const [query, setQuery] = useState('')
  const [toast, setToast] = useState<string | null>(null)
  const [editing, setEditing] = useState(false)
  const [draftTitle, setDraftTitle] = useState('')
  const [draftContent, setDraftContent] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    void window.api.getPrompts().then(setPrompts)
    void window.api.getPlatform().then((platform) => {
      document.documentElement.classList.add(`platform-${platform}`)
    })
    void window.api.getTheme().then((saved) => {
      setTheme(saved)
    })
    void window.api.setExpanded(false)
  }, [])

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove('theme-light', 'theme-dark', 'dark')
    root.classList.add(`theme-${theme}`)
    if (theme === 'dark') root.classList.add('dark')
  }, [theme])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 2200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return prompts
    return prompts.filter(
      (item) =>
        item.title.toLowerCase().includes(q) || item.content.toLowerCase().includes(q)
    )
  }, [prompts, query])

  const selected = useMemo(
    () => (selectedId ? (prompts.find((p) => p.id === selectedId) ?? null) : null),
    [prompts, selectedId]
  )

  useEffect(() => {
    if (selectedId && !prompts.some((p) => p.id === selectedId)) {
      setSelectedId(null)
    }
  }, [prompts, selectedId])

  const togglePanel = async (): Promise<void> => {
    const next = !expanded
    setExpanded(next)
    if (!next) {
      setEditing(false)
      setSelectedId(null)
    }
    await window.api.setExpanded(next)
    await window.api.setIgnoreMouseEvents(next ? false : true, { forward: true })
  }

  const openDetail = (id: string): void => {
    setEditing(false)
    setSelectedId(id)
  }

  const closeDetail = (): void => {
    setSelectedId(null)
  }

  const toggleTheme = async (): Promise<void> => {
    const next: ThemeMode = theme === 'light' ? 'dark' : 'light'
    const saved = await window.api.setTheme(next)
    setTheme(saved)
  }

  const onCopy = async (text: string): Promise<void> => {
    await window.api.copyPrompt(text)
    setToast('已复制到剪贴板')
  }

  const onPaste = async (text: string): Promise<void> => {
    const result = await window.api.pastePrompt(text)
    setToast(result.message)
  }

  const onSaveDraft = async (): Promise<void> => {
    if (!draftTitle.trim() || !draftContent.trim()) {
      setToast('标题和内容不能为空')
      return
    }
    const next = await window.api.upsertPrompt({
      title: draftTitle.trim(),
      content: draftContent.trim()
    })
    setPrompts(next)
    setDraftTitle('')
    setDraftContent('')
    setEditing(false)
    setToast('已保存')
  }

  const onDelete = async (id: string): Promise<void> => {
    const next = await window.api.deletePrompt(id)
    setPrompts(next)
    if (selectedId === id) setSelectedId(null)
    setToast('已删除')
  }

  return (
    <div className="relative flex h-screen w-screen items-end bg-transparent p-1">
      {expanded && (
        <div className="glass-panel panel-enter relative mr-1.5 flex h-full min-w-0 flex-1 flex-col overflow-hidden rounded-[20px]">
          {selected ? (
            <>
              <header
                className="glass-nav ui-divider flex h-11 shrink-0 items-center gap-1 border-b px-2"
                style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
              >
                <Interactive className="flex min-w-0 flex-1 items-center gap-0.5">
                  <button
                    type="button"
                    className="btn-icon shrink-0"
                    style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
                    onClick={closeDetail}
                    title="返回列表"
                    aria-label="返回列表"
                  >
                    <ChevronLeftIcon />
                  </button>
                  <div className="min-w-0 flex-1 pr-1">
                    <div className="ui-title truncate">{selected.title}</div>
                    <div className="ui-tertiary truncate text-[10px] leading-none tracking-wide">
                      详情
                    </div>
                  </div>
                </Interactive>
                <Interactive>
                  <button
                    type="button"
                    className="btn-icon"
                    style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
                    onClick={() => void toggleTheme()}
                    title={theme === 'light' ? '切换深色模式' : '切换浅色模式'}
                    aria-label={theme === 'light' ? '切换深色模式' : '切换浅色模式'}
                  >
                    {theme === 'light' ? <MoonIcon /> : <SunIcon />}
                  </button>
                </Interactive>
              </header>

              <Interactive className="detail-body min-h-0 flex-1 overflow-y-auto px-4 py-4">
                <div className="detail-enter">
                  <h2 className="detail-title">{selected.title}</h2>
                  {selected.updatedAt > 0 && (
                    <p className="detail-meta">更新于 {formatUpdatedAt(selected.updatedAt)}</p>
                  )}
                  <div className="detail-content">{selected.content}</div>
                </div>
              </Interactive>

              <Interactive className="ui-divider shrink-0 border-t px-3 py-2.5">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void onCopy(selected.content)}
                    className="btn-secondary"
                  >
                    复制
                  </button>
                  <button
                    type="button"
                    onClick={() => void onPaste(selected.content)}
                    className="btn-primary"
                  >
                    注入
                  </button>
                  <button
                    type="button"
                    onClick={() => void onDelete(selected.id)}
                    className="btn-destructive ml-auto"
                  >
                    删除
                  </button>
                </div>
              </Interactive>
            </>
          ) : (
            <>
              <header
                className="glass-nav ui-divider flex h-11 shrink-0 items-center justify-between border-b px-3"
                style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
              >
                <div className="min-w-0">
                  <div className="ui-title truncate">Prompt</div>
                  <div className="ui-tertiary truncate text-[10px] leading-none tracking-wide">
                    悬浮收纳
                  </div>
                </div>
                <Interactive className="flex items-center gap-0.5">
                  <button
                    type="button"
                    className="btn-icon"
                    style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
                    onClick={() => void toggleTheme()}
                    title={theme === 'light' ? '切换深色模式' : '切换浅色模式'}
                    aria-label={theme === 'light' ? '切换深色模式' : '切换浅色模式'}
                  >
                    {theme === 'light' ? <MoonIcon /> : <SunIcon />}
                  </button>
                  <button
                    type="button"
                    className="btn-icon"
                    style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
                    onClick={() => setEditing((v) => !v)}
                    title={editing ? '取消新建' : '新建提示词'}
                    aria-label={editing ? '取消新建' : '新建提示词'}
                    aria-pressed={editing}
                  >
                    <PlusIcon />
                  </button>
                </Interactive>
              </header>

              <Interactive className="ui-divider shrink-0 border-b px-3 py-2.5">
                <div className="search-field">
                  <SearchIcon />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="搜索提示词"
                    className="ui-input w-full px-2.5 py-1.5 text-[12px]"
                    aria-label="搜索提示词"
                  />
                </div>
              </Interactive>

              {editing && (
                <Interactive className="ui-divider shrink-0 space-y-2 border-b px-3 py-3">
                  <input
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    placeholder="标题"
                    className="ui-input w-full px-2.5 py-1.5 text-[12px]"
                    aria-label="提示词标题"
                  />
                  <textarea
                    value={draftContent}
                    onChange={(e) => setDraftContent(e.target.value)}
                    placeholder="提示词内容"
                    rows={4}
                    className="ui-input w-full resize-none px-2.5 py-2 text-[12px] leading-[1.45]"
                    aria-label="提示词内容"
                  />
                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => void onSaveDraft()}
                      className="btn-primary flex-1"
                    >
                      保存
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(false)
                        setDraftTitle('')
                        setDraftContent('')
                      }}
                      className="btn-ghost"
                    >
                      取消
                    </button>
                  </div>
                </Interactive>
              )}

              <div className="min-h-0 flex-1 overflow-y-auto">
                {filtered.length === 0 ? (
                  <div className="empty-state">
                    <p className="empty-state-title">
                      {query.trim() ? '未找到匹配项' : '还没有提示词'}
                    </p>
                    <p className="empty-state-body">
                      {query.trim()
                        ? '试试其他关键词，或清空搜索。'
                        : '点右上角 + 新建一条，随时复制或注入。'}
                    </p>
                  </div>
                ) : (
                  filtered.map((item, index) => (
                    <Interactive
                      key={item.id}
                      className="prompt-row list-item-enter"
                      style={
                        { animationDelay: `${Math.min(index, 8) * 20}ms` } as React.CSSProperties
                      }
                    >
                      <button
                        type="button"
                        className="prompt-row-hit"
                        onClick={() => openDetail(item.id)}
                        aria-label={`查看「${item.title}」详情`}
                      >
                        <div className="min-w-0 flex-1 text-left">
                          <div className="prompt-title truncate">{item.title}</div>
                          <div className="prompt-preview">{item.content}</div>
                        </div>
                        <span className="prompt-chevron ui-tertiary shrink-0" aria-hidden="true">
                          <ChevronRightIcon />
                        </span>
                      </button>
                      <div className="flex items-center gap-1.5 px-3 pb-2.5">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            void onCopy(item.content)
                          }}
                          className="btn-secondary"
                        >
                          复制
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            void onPaste(item.content)
                          }}
                          className="btn-primary"
                        >
                          注入
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            void onDelete(item.id)
                          }}
                          className="btn-destructive ml-auto"
                        >
                          删除
                        </button>
                      </div>
                    </Interactive>
                  ))
                )}
              </div>

              <footer className="ui-divider ui-tertiary shrink-0 border-t px-3 py-2 text-[10px] tracking-wide">
                点击条目查看详情 · ⌘⇧P 唤起
              </footer>
            </>
          )}

          {toast && (
            <div className="toast-pill" role="status" aria-live="polite">
              <span className="ui-toast inline-flex">
                <CheckIcon />
              </span>
              {toast}
            </div>
          )}
        </div>
      )}

      <FloatingOrb expanded={expanded} onToggle={() => void togglePanel()} />
    </div>
  )
}
