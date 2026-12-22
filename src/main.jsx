import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App.jsx'
import data from '../content.json'
const root = document.getElementById('root')
const app = <App data={data} path={location.pathname} />
if (root.hasChildNodes() && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  hydrateRoot(root, app)
else createRoot(root).render(app)

// Refresh just the visitor tab when Studio saves a change.
if (import.meta.hot) import.meta.hot.accept('../content.json', () => location.reload())
