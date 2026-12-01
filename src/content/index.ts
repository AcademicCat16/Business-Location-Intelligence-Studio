import { chapter1 } from './chapter1.ts'
import { chapter2 } from './chapter2.ts'
import { chapter3 } from './chapter3.ts'
import { chapter4 } from './chapter4.ts'
export { EXPRESS } from './express.ts'
export { CHAPTERS } from './types.ts'
export const MISSIONS = [...chapter1, ...chapter2, ...chapter3, ...chapter4]
export const pad = (n: number) => String(n).padStart(2, '0')
