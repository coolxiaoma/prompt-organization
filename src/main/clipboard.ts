import { clipboard, Notification } from 'electron'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { hideWindow, showWindow } from './window'

const execFileAsync = promisify(execFile)

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function simulatePaste(): Promise<boolean> {
  try {
    if (process.platform === 'darwin') {
      await execFileAsync('osascript', [
        '-e',
        'tell application "System Events" to keystroke "v" using command down'
      ])
      return true
    }

    if (process.platform === 'win32') {
      // 需要较新 PowerShell；失败时回退为仅复制
      await execFileAsync('powershell', [
        '-NoProfile',
        '-Command',
        "Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('^v')"
      ])
      return true
    }

    // Linux：优先 xdotool
    await execFileAsync('xdotool', ['key', 'ctrl+v'])
    return true
  } catch {
    return false
  }
}

export interface PasteResult {
  copied: boolean
  pasted: boolean
  message: string
}

/**
 * 写入剪贴板，并尝试向当前前台应用模拟粘贴。
 * macOS 自动粘贴需要「辅助功能」权限；失败时至少保证已复制。
 */
export async function pastePrompt(text: string): Promise<PasteResult> {
  clipboard.writeText(text)

  hideWindow()
  await sleep(120)

  const pasted = await simulatePaste()

  // 稍后再显示，避免遮挡用户正在使用的输入框
  await sleep(80)
  showWindow()

  if (pasted) {
    return { copied: true, pasted: true, message: '已注入到当前应用' }
  }

  if (Notification.isSupported()) {
    new Notification({
      title: 'Prompt 悬浮收纳',
      body: '已复制到剪贴板，请手动 Cmd/Ctrl + V 粘贴'
    }).show()
  }

  return {
    copied: true,
    pasted: false,
    message: '已复制到剪贴板（自动粘贴需要系统辅助功能权限）'
  }
}
