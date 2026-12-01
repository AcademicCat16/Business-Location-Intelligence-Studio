import { useMemo, useRef, useState } from 'react'
import { buildPrompt, type PromptSpec } from '../lib/prompt.ts'

async function copyText(t: string) {
  try { await navigator.clipboard.writeText(t); return true } catch { /* try the older method */ }
  const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;left:-9999px'
  document.body.appendChild(a); a.select(); let ok = false
  try { ok = document.execCommand('copy') } catch { ok = false }
  a.remove(); return ok
}

export function PromptBox({ spec }: { spec: PromptSpec }) {
  const text = useMemo(() => buildPrompt(spec), [spec])
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle')
  const pre = useRef<HTMLPreElement>(null); const t = useRef<number>(0)
  const copy = async () => {
    const ok = await copyText(text); setState(ok ? 'ok' : 'fail'); clearTimeout(t.current)
    if (ok) t.current = window.setTimeout(() => setState('idle'), 6000)
    else setTimeout(() => { const r = document.createRange(); r.selectNodeContents(pre.current!); const s = getSelection()!; s.removeAllRanges(); s.addRange(r) }, 50)
  }
  return <div className="prompt">
    <div className="prompt-h"><strong>{spec.title}</strong><button type="button" className="btn primary big" onClick={copy}>Copy Codex Prompt</button></div>
    <p className={`prompt-s ${state}`} role="status">{state === 'ok' ? 'Copied! Paste this into your Codex conversation.' : state === 'fail' ? 'Your browser blocked copying. The prompt is selected below, so press Ctrl+C or ⌘C.' : ''}</p>
    <pre ref={pre} tabIndex={0} aria-label="Codex prompt text, scrollable">{text}</pre>
    <p className="prompt-i">Run the prompt in Codex, explore your results, and return here when you’re ready.</p>
  </div>
}
