import { lazy, Suspense } from 'react'
import { BrowserRouter } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/shared/lib/queryClient'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { AuthContextProvider } from './providers/AuthContextProvider'
import { ThemeProvider } from './providers/ThemeProvider'
import { AppRoutes } from './providers/routes/AppRoutes'
import { TooltipProvider } from '@/shared/ui/Tooltip'

const Notification = lazy(() =>
	import('@/shared/ui/Notification').then(m => ({ default: m.Notifacation }))
)

function App() {
	return (
		<ErrorBoundary>
			<TooltipProvider>
				<QueryClientProvider client={queryClient}>
					<BrowserRouter
						future={{
							v7_startTransition: false,
							v7_relativeSplatPath: true
						}}
					>
						<AuthContextProvider>
							<ThemeProvider>
								<AppRoutes />
								<Suspense fallback={null}>
									<Notification />
								</Suspense>
							</ThemeProvider>
						</AuthContextProvider>
					</BrowserRouter>
				</QueryClientProvider>
			</TooltipProvider>
		</ErrorBoundary>
	)
}

export default App
