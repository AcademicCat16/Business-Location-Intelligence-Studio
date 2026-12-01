import { useSyncExternalStore } from 'react'

/** The student's folder path. Kept in this browser only and never sent anywhere. */
const KEY = 'placelab-workspace-v1'
const PROJECT = 'Business_Location_Intelligence_Project'

export interface Workspace { path: string; project: string; os: 'windows' | 'mac' }
export type Check = { ok: true; ws: Workspace } | { ok: false; msg: string }

/** Clean and check a pasted path. The website cannot know whether the folder exists. */
export function parseWorkspace(input: string): Check {
  let p = input.trim().replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim()
  if (!p) return { ok: false, msg: 'Paste the full path of your folder first.' }
  if (/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028\u2029]/.test(p)) return { ok: false, msg: 'The path must be one line of plain text. Copy it again from your file manager.' }
  if (p.length > 300) return { ok: false, msg: 'That path is too long. Choose a shorter folder path.' }
  if (/^[a-z][a-z0-9+.-]+:\/\//i.test(p)) return { ok: false, msg: 'That looks like a web address. Paste a folder path from your own computer.' }
  if (/[{}<>|*?`]/.test(p) || p.includes('$(')) return { ok: false, msg: 'The path has a character that folder names cannot use here. Copy it again from your file manager.' }
  const win = /^[a-z]:([\\/]|$)/i.test(p) || /^\\\\[^\\]+\\[^\\]+/.test(p), mac = /^\//.test(p) || /^~\//.test(p)
  if (!win && !mac) return { ok: false, msg: 'Use the full path. On Windows it starts with a letter such as C:\\. On macOS it starts with /Users/.' }
  const sep = win ? '\\' : '/'
  if (win) p = p.replace(/\//g, '\\')
  const unc = win && p.startsWith('\\\\')
  p = (unc ? '\\\\' : '') + (unc ? p.slice(2) : p).replace(win ? /\\{2,}/g : /\/{2,}/g, sep)
  const strip = () => { while (p.length > 1 && p.endsWith(sep)) p = p.slice(0, -1) }
  strip()
  if (p.slice(win ? 2 : 0).includes(':') && win) return { ok: false, msg: 'The path has a colon in an unexpected place. Copy it again from your file manager.' }
  const parts = p.split(sep)
  if (parts.some(x => x === '..' || x === '.')) return { ok: false, msg: 'Use the full folder path without dots.' }
  if (parts[parts.length - 1].toLowerCase() === PROJECT.toLowerCase()) { p = p.slice(0, -(PROJECT.length + 1)); strip() }
  if (/^[a-z]:$/i.test(p) || p === '' || p === '/' || p === '~') return { ok: false, msg: 'Choose a folder you made for this project, not a whole drive.' }
  if (p.split(sep).some(x => /^business[-_ ]location[-_ ]intelligence[-_ ]studio$/i.test(x))) return { ok: false, msg: 'That is the instructor’s website folder. Choose your own folder for your research.' }
  if (p.split(sep).some(x => /^\.git(hub)?$/i.test(x))) return { ok: false, msg: 'Choose an ordinary folder that is not part of a Git repository.' }
  return { ok: true, ws: { path: p, project: p + sep + PROJECT, os: win ? 'windows' : 'mac' } }
}

const read = (): Workspace | null => { try { const c = parseWorkspace(localStorage.getItem(KEY) ?? ''); return c.ok ? c.ws : null } catch { return null } }
let state: Workspace | null = typeof localStorage === 'undefined' ? null : read()
const subs = new Set<() => void>()
export function setWorkspace(ws: Workspace | null) {
  state = ws
  try { if (ws) localStorage.setItem(KEY, ws.path); else localStorage.removeItem(KEY) } catch { /* private mode: kept for this visit */ }
  subs.forEach(f => f())
}
export const useWorkspace = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => state)
