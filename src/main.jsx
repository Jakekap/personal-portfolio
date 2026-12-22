import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import data from '../content.json'
createRoot(document.getElementById('root')).render(<App data={data} />)

// Refresh just the visitor tab when Studio saves a change.
if (import.meta.hot) import.meta.hot.accept('../content.json', () => location.reload())
