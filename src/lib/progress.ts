import { useSyncExternalStore } from 'react'

/** Self-reported progress only. No research data is ever stored here. */
const KEY = 'placelab-progress-v1'
const TOTAL = 18
const id = (n: number) => `M${String(n).padStart(2, '0')}`
/** Version 1.0 checkpoints and the missions they covered, so earlier progress carries over. */
const OLD: Record<string, number[]> = { E1: [0, 1], E2: [2, 3, 4, 5], E3: [6, 7, 8, 9, 10], E4: [11], E5: [12, 13], E6: [14, 15, 16], E7: [17] }

export interface Progress { done: Record<string, true>; at: number | null }
function load(): Progress {
  let raw: any = {}
  try { raw = JSON.parse(localStorage.getItem(KEY) || '{}') || {} } catch { /* start fresh */ }
  const done: Record<string, true> = {}
  for (let n = 0; n < TOTAL; n++) if (raw[id(n)]) done[id(n)] = true
  for (const [k, ms] of Object.entries(OLD)) if (raw[k]) ms.forEach(n => { done[id(n)] = true })
  return { done, at: Number.isInteger(raw.at) && raw.at >= 0 && raw.at < TOTAL ? raw.at : null }
}
let state = load()
const subs = new Set<() => void>()
const set = (s: Progress) => {
  state = s
  try { localStorage.setItem(KEY, JSON.stringify({ ...s.done, at: s.at })) } catch { /* private mode: progress lasts for this visit */ }
  subs.forEach(f => f())
}
export const complete = (n: number) => set({ done: { ...state.done, [id(n)]: true }, at: n < TOTAL - 1 ? n + 1 : null })
export const resetProgress = () => set({ done: {}, at: null })
export const useProgress = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => state)

export const isDone = (p: Progress, n: number) => !!p.done[id(n)]
export const countDone = (p: Progress) => Object.keys(p.done).length
/** Where the single home page button leads. */
export function nextStop(p: Progress): string {
  if (p.at !== null && !isDone(p, p.at)) return `/mission/${p.at}`
  for (let n = 0; n < TOTAL; n++) if (!isDone(p, n)) return `/mission/${n}`
  return '/finish'
}
