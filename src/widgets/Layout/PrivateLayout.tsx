import { lazy, memo, Suspense, useCallback, useState, type PropsWithChildren } from 'react'
import {
	isLegacyNavigationLayout,
	NAVIGATION_LAYOUT,
	type NavigationLayoutMode
} from '@/shared/config/navigationLayout'
import { TooltipProvider } from '@/shared/ui/Tooltip'
import { NetworkStatusBanner } from './NetworkStatusBanner'

const Sidebar = lazy(() => import('./Sidebar').then(m => ({ default: m.Sidebar })))
const Header = lazy(() => import('./Header').then(m => ({ default: m.Header })))
const LegacyHeader = lazy(() =>
	import('./LegacyHeader').then(m => ({ default: m.LegacyHeader }))
)
const Main = lazy(() => import('./Main').then(m => ({ default: m.Main })))
const Footer = lazy(() => import('./Footer').then(m => ({ default: m.Footer })))

const SIDEBAR_COLLAPSED_KEY = 'glpi-sidebar-collapsed'

const getInitialSidebarCollapsed = (): boolean => {
	try {
		return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true'
	} catch {
		return false
	}
}

interface PrivateLayoutProps extends PropsWithChildren {
	layoutMode?: NavigationLayoutMode
}

export const PrivateLayout = memo(
	({ children, layoutMode = NAVIGATION_LAYOUT }: PrivateLayoutProps) => {
		const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(getInitialSidebarCollapsed)
		const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

		const handleToggleSidebar = useCallback(() => {
			setSidebarCollapsed(prev => {
				const next = !prev
				try {
					localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next))
				} catch {
					// Ignorar errores de acceso a localStorage
				}
				return next
			})
		}, [])

		const handleToggleMobileMenu = useCallback(() => {
			setMobileMenuOpen(prev => !prev)
		}, [])

		const handleCloseMobileMenu = useCallback(() => {
			setMobileMenuOpen(false)
		}, [])

		if (isLegacyNavigationLayout(layoutMode)) {
			return (
				<TooltipProvider delayDuration={250}>
					<a
						href="#main-content"
						className="focus:bg-azul sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
					>
						Saltar al contenido principal
					</a>
					<Suspense
						fallback={
							<header>
								<section className="border-naranja bg-muted min-h-10" />
								<section className="bg-azul min-h-16 dark:bg-slate-900" />
							</header>
						}
					>
						<LegacyHeader />
					</Suspense>
					<Suspense fallback={<main className="bg-background flex flex-1" />}>
						<Main className="md:w-[calc(100vw-1rem)]">
							<NetworkStatusBanner />
							{children}
						</Main>
					</Suspense>
					<Suspense
						fallback={<footer className="h-8 min-h-8 bg-slate-700 dark:bg-slate-950" />}
					>
						<Footer />
					</Suspense>
				</TooltipProvider>
			)
		}

		return (
			<TooltipProvider delayDuration={250}>
				<div className="bg-background text-foreground row-span-3 flex min-h-dvh w-full min-w-0">
					<a
						href="#main-content"
						className="focus:bg-azul sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
					>
						Saltar al contenido principal
					</a>

					<Suspense
						fallback={
							<aside
								aria-hidden="true"
								className="bg-sidebar border-sidebar-border hidden w-64 shrink-0 border-r md:flex"
							/>
						}
					>
						<Sidebar
							collapsed={sidebarCollapsed}
							mobileOpen={mobileMenuOpen}
							onToggleCollapse={handleToggleSidebar}
							onCloseMobile={handleCloseMobileMenu}
						/>
					</Suspense>

					<div className="flex min-w-0 flex-1 flex-col">
						<Suspense
							fallback={
								<header className="bg-azul h-14 min-h-14 w-full dark:bg-slate-900" />
							}
						>
							<Header
								sidebarCollapsed={sidebarCollapsed}
								mobileMenuOpen={mobileMenuOpen}
								onToggleSidebar={handleToggleSidebar}
								onToggleMobileMenu={handleToggleMobileMenu}
							/>
						</Suspense>

						<Suspense fallback={<main className="bg-background flex flex-1" />}>
							<Main>
								<NetworkStatusBanner />
								{children}
							</Main>
						</Suspense>

						<Suspense
							fallback={
								<footer className="h-8 min-h-8 bg-slate-700 dark:bg-slate-950" />
							}
						>
							<Footer />
						</Suspense>
					</div>
				</div>
			</TooltipProvider>
		)
	}
)

PrivateLayout.displayName = 'PrivateLayout'
