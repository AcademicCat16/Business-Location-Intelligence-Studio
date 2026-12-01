import type { PromptSpec } from '../lib/prompt.ts'

export type Kind = 'Established model' | 'Identity' | 'Teaching heuristic' | 'Advanced option'
export interface Eq { name: string; tex: string; say: string; kind: Kind }
export interface Create { t: string; label: string }
export interface Mission {
  n: number; ch: 1 | 2 | 3 | 4; title: string; hook: string; big: string; eqs: Eq[]
  demo: string; demoTitle: string; demoAsk: string; research: string; creates: Create[]; prompt: PromptSpec
}
export interface Express { n: number; title: string; hook: string; covers: number[]; creates: Create[]; prompt: PromptSpec }

export const CHAPTERS = [
  { n: 1 as const, title: 'Discover Your Market', color: 'sky', blurb: 'Decide what kind of place your venture needs, and which part of the map deserves your attention.' },
  { n: 2 as const, title: 'Explore the Neighborhood', color: 'mint', blurb: 'Layer people, rivals, partners, and travel time until a neighborhood starts to explain itself.' },
  { n: 3 as const, title: 'Think Like a Location Scientist', color: 'lavender', blurb: 'Use gravity models, leases, break-even analysis, and ranking methods to compare real options.' },
  { n: 4 as const, title: 'Make Your Investment Decision', color: 'peach', blurb: 'Look for hidden risks, stress the numbers, then choose and defend a home for your business.' },
]
