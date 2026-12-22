import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { initializeTheme } from '@/shared/lib/theme/applyTheme'
import App from './App.tsx'
import './styles/index.css'

initializeTheme()

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<App />
	</StrictMode>
)
