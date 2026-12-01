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
  const [open, setOpen] = useState(false)
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle')
  const pre = useRef<HTMLPreElement>(null); const t = useRef<number>(0)
  const copy = async () => {
    const ok = await copyText(text); setState(ok ? 'ok' : 'fail'); clearTimeout(t.current)
    if (ok) t.current = window.setTimeout(() => setState('idle'), 5000)
    else { setOpen(true); setTimeout(() => { const r = document.createRange(); r.selectNodeContents(pre.current!); const s = getSelection()!; s.removeAllRanges(); s.addRange(r) }, 50) }
  }
  const download = () => {
    const u = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' })); const a = document.createElement('a')
    a.href = u; a.download = `PLACE_LAB_${spec.id}_prompt.txt`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000)
  }
  return <div className="prompt">
    <div className="prompt-h"><div><strong>{spec.id}: {spec.title}</strong><span>{text.split(/\s+/).length.toLocaleString()} words, complete and ready to paste into Codex</span></div>
      <div className="prompt-b">
        <button type="button" className="btn primary" onClick={copy}>{state === 'ok' ? 'Copied' : 'Copy Prompt'}</button>
        <button type="button" className="btn" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Collapse Prompt' : 'Expand Full Prompt'}</button>
        <button type="button" className="btn" onClick={download}>Download .txt</button>
      </div></div>
    <p className="prompt-s" role="status">{state === 'ok' ? 'Prompt copied. Open Codex in your project folder and paste it.' : state === 'fail' ? 'Your browser blocked copying. The prompt is selected below: press Ctrl+C or ⌘C, or use Download.' : ''}</p>
    <pre ref={pre} className={open ? 'open' : ''} tabIndex={open ? 0 : -1} aria-label="Prompt text">{text}</pre>
    {!open && <div className="fade" />}
  </div>
}
