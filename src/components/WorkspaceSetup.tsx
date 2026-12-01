import { useId, useRef, useState } from 'react'
import { parseWorkspace, setWorkspace, useWorkspace } from '../lib/workspace.ts'

/** One-time setup. Shown in full at the start of Mission 00, and above a prompt only if the path is still missing. */
export function WorkspaceSetup({ brief = false }: { brief?: boolean }) {
  const ws = useWorkspace(); const [edit, setEdit] = useState(false); const [v, setV] = useState(''); const [err, setErr] = useState(''); const id = useId(); const box = useRef<HTMLInputElement>(null)
  const save = (e: React.FormEvent) => {
    e.preventDefault(); const c = parseWorkspace(v)
    if (!c.ok) { setErr(c.msg); box.current?.focus(); return }
    setErr(''); setWorkspace(c.ws); setEdit(false)
  }
  const change = () => { setV(ws?.path ?? ''); setErr(''); setEdit(true); setTimeout(() => box.current?.focus(), 30) }
  if (ws && !edit) return <div className="ws-set"><p><b>My Local Workspace Folder</b><code>{ws.path}</code></p><button type="button" className="quiet" onClick={change}>Change folder</button></div>
  return <form className="ws" onSubmit={save} noValidate>
    <label htmlFor={id}>My Local Workspace Folder</label>
    <div className="ws-row"><input ref={box} id={id} type="text" value={v} onChange={e => setV(e.target.value)} placeholder="Paste your local folder path here" autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-invalid={!!err} aria-describedby={`${id}-h ${id}-e`} /><button type="submit" className="btn">Save folder</button></div>
    <p className="ws-e" id={`${id}-e`} role="alert">{err}</p>
    <div className="ws-h" id={`${id}-h`}><p><b>Windows</b> <code>C:\Users\YourName\Documents\Place Lab Research</code><br />In File Explorer, select the folder and choose Copy as path.</p><p><b>macOS</b> <code>/Users/yourname/Documents/Place Lab Research</code><br />In Finder, right-click the folder, hold Option, and choose Copy as Pathname.</p></div>
    {!brief && <p className="hint">This website cannot open or check folders on your computer. The path is saved only in this browser and is added to each prompt you copy.</p>}
  </form>
}
