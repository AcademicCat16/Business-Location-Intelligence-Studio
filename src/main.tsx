import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import '@fontsource/young-serif'
import '@fontsource-variable/hanken-grotesk'
import 'katex/dist/katex.min.css'
import './styles.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(<HashRouter><App /></HashRouter>)
