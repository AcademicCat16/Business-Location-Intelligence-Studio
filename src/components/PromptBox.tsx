import { useMemo, useRef, useState } from 'react'
import { buildPrompt, personalize, type PromptSpec } from '../lib/prompt.ts'
import { useWorkspace } from '../lib/workspace.ts'
import { WorkspaceSetup } from './WorkspaceSetup'

async function copyText(t: string) {
  try { await navigator.clipboard.writeText(t); return true } catch { /* try the older method */ }
  const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;left:-9999px'
  document.body.appendChild(a); a.select(); let ok = false
  try { ok = document.execCommand('copy') } catch { ok = false }
  a.remove(); return ok
}

export function PromptBox({ spec, setupAbove = false }: { spec: PromptSpec; setupAbove?: boolean }) {
  const ws = useWorkspace()
  const text = useMemo(() => personalize(buildPrompt(spec), ws?.path ?? null, ws?.project ?? null), [spec, ws])
  const [state, setState] = useState<'idle' | 'ok' | 'fail' | 'need'>('idle')
  const pre = useRef<HTMLPreElement>(null); const t = useRef<number>(0)
  const copy = async () => {
    clearTimeout(t.current)
    if (!ws) { setState('need'); const f = document.querySelector<HTMLInputElement>('.ws input'); f?.scrollIntoView({ block: 'center' }); f?.focus({ preventScroll: true }); return }
    const ok = await copyText(text); setState(ok ? 'ok' : 'fail')
    if (ok) t.current = window.setTimeout(() => setState('idle'), 6000)
    else setTimeout(() => { const r = document.createRange(); r.selectNodeContents(pre.current!); const s = getSelection()!; s.removeAllRanges(); s.addRange(r) }, 50)
  }
  return <div className="prompt">
    {!ws && !setupAbove && <div className="ws-first"><h3>One step first</h3><p>Tell the prompts where your research folder is. You only do this once.</p><WorkspaceSetup brief /></div>}
    <div className="prompt-h"><strong>{spec.title}</strong><button type="button" className="btn primary big" onClick={copy}>Copy Codex Prompt</button></div>
    <p className={`prompt-s ${state}`} role="status">{state === 'ok' ? 'Copied! Paste this into your Codex conversation.' : state === 'fail' ? 'Your browser blocked copying. The prompt is selected below, so press Ctrl+C or ⌘C.' : state === 'need' && !ws ? `Save your workspace folder first${setupAbove ? ', at the top of this mission' : ''}. Then copy the prompt.` : ''}</p>
    <pre ref={pre} tabIndex={0} aria-label="Codex prompt text, scrollable">{text}</pre>
    <p className="prompt-i">Run the prompt in Codex, explore your results, and return here when you’re ready.</p>
    {ws && !setupAbove && <WorkspaceSetup />}
  </div>
}
