import { useSyncExternalStore } from 'react'

/** Self-reported progress only. No research data is ever stored here. */
const KEY = 'placelab-progress-v1'
let state: Record<string, true> = (() => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {} } catch { return {} } })()
const subs = new Set<() => void>()
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* private mode: progress lasts for this visit */ } subs.forEach(f => f()) }
export const toggle = (id: string) => { const n = { ...state }; if (n[id]) delete n[id]; else n[id] = true; state = n; save() }
export const resetProgress = () => { state = {}; save() }
export const useProgress = () => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f) } }, () => state)
