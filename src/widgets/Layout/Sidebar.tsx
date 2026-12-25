import { type MouseEvent, memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown, Loader2, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import {
	canAccessNavItem,
	findActiveGlpiGroupId,
	glpiHomeItem,
	glpiNavigationGroups,
	isNavPathActive
} from '@/app/providers/routes/navigation'
import { prefetchRoute } from '@/app/providers/routes/routePrefetch'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { titleLogo } from '@/shared/config'
import { useNavigationProgressStore } from '@/shared/lib/navigation/useNavigationProgressStore'
import { useTransitionNavigate } from '@/shared/lib/navigation/useTransitionNavigate'
import { cn } from '@/shared/lib/utils'
import { Icon } from '@/shared/ui/icon/Icon'
import { LazyWhiteLogoImage } from '@/shared/ui/Images/LazyWhiteLogoImage'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/Tooltip'

interface SidebarProps {
	collapsed: boolean
	mobileOpen: boolean
	onToggleCollapse: () => void
	onCloseMobile: () => void
}

function isModifiedClick(event: MouseEvent<HTMLAnchorElement>): boolean {
	return (
		event.metaKey ||
		event.ctrlKey ||
		event.shiftKey ||
		event.altKey ||
		event.button !== 0
	)
}

function SidebarContent({
	collapsed,
	isMobile = false,
	onToggleCollapse,
	onCloseMobile
}: {
	collapsed: boolean
	isMobile?: boolean
	onToggleCollapse: () => void
	onCloseMobile: () => void
}) {
	const location = useLocation()
	const { navigateWithFeedback } = useTransitionNavigate()
	const pendingPath = useNavigationProgressStore(state => state.pendingPath)
	const { hasPermission, allowedCategoryIds } = usePermissionCheck()

	const visibleGroups = useMemo(() => {
		return glpiNavigationGroups
			.map(group => ({
				...group,
				navs: group.navs.filter(item =>
					canAccessNavItem(item, hasPermission, allowedCategoryIds)
				)
			}))
			.filter(group => group.navs.length > 0)
	}, [hasPermission, allowedCategoryIds])

	const activeGroupId = useMemo(
		() => findActiveGlpiGroupId(location.pathname, visibleGroups),
		[location.pathname, visibleGroups]
	)

	const [toggledGroups, setToggledGroups] = useState<Record<string, boolean>>({})

	const isGroupExpanded = (groupId: string): boolean => {
		if (groupId in toggledGroups) {
			return toggledGroups[groupId]
		}
		if (activeGroupId) {
			return activeGroupId === groupId
		}
		return groupId === (visibleGroups[0]?.id ?? 'assets')
	}

	const toggleGroup = (groupId: string) => {
		const currentlyExpanded = isGroupExpanded(groupId)
		if (collapsed && !isMobile) {
			onToggleCollapse()
			setToggledGroups(prev => ({ ...prev, [groupId]: true }))
			return
		}
		setToggledGroups(prev => ({ ...prev, [groupId]: !currentlyExpanded }))
	}

	const handleLinkClick = useCallback(
		(event: MouseEvent<HTMLAnchorElement>, path: string) => {
			if (isModifiedClick(event)) return
			event.preventDefault()
			if (isMobile) onCloseMobile()
			navigateWithFeedback(path)
		},
		[isMobile, onCloseMobile, navigateWithFeedback]
	)

	const isHomeActive = isNavPathActive(location.pathname, glpiHomeItem.path)
	const isHomePending = pendingPath === glpiHomeItem.path && !isHomeActive

	const homeLink = (
		<Link
			to={glpiHomeItem.path}
			aria-current={isHomeActive ? 'page' : undefined}
			onClick={event => handleLinkClick(event, glpiHomeItem.path)}
			onMouseEnter={() => prefetchRoute(glpiHomeItem.path)}
			onFocus={() => prefetchRoute(glpiHomeItem.path)}
			onPointerDown={() => prefetchRoute(glpiHomeItem.path)}
			className={cn(
				'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
				collapsed && !isMobile ? 'justify-center px-2' : '',
				isHomeActive
					? 'bg-sidebar-accent text-sidebar-accent-foreground border-naranja border-l-3'
					: isHomePending
						? 'bg-sidebar-accent/80 text-white'
						: 'text-sidebar-foreground/85 hover:bg-sidebar-accent/70 hover:text-sidebar-accent-foreground'
			)}
		>
			<Icon name="home" className="h-4 w-4 shrink-0" aria-hidden="true" />
			{(!collapsed || isMobile) && <span className="truncate">{glpiHomeItem.title}</span>}
			{(!collapsed || isMobile) && isHomePending && (
				<Loader2 className="ml-auto h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
			)}
		</Link>
	)

	return (
		<div className="flex h-full flex-col">
			{/* Marca y botón colapsar/cerrar */}
			<div
				className={cn(
					'border-sidebar-border flex h-14 min-h-14 items-center border-b px-3',
					collapsed && !isMobile ? 'justify-center' : 'justify-between gap-2'
				)}
			>
				{(!collapsed || isMobile) && (
					<Link
						to="/"
						onClick={event => handleLinkClick(event, '/')}
						onPointerDown={() => prefetchRoute('/')}
						className="flex min-w-0 items-center gap-2.5 rounded-md focus-visible:outline-none"
						aria-label="Ir al inicio de Inventario"
					>
						<LazyWhiteLogoImage
							className="h-8 w-8 shrink-0 object-contain"
							width={32}
							height={32}
						/>
						<div className="min-w-0 leading-tight">
							<p className="truncate text-xs font-semibold text-white">
								Soporte Técnico
							</p>
							<p className="text-naranja-300 truncate text-[11px] font-medium">
								{titleLogo}
							</p>
						</div>
					</Link>
				)}

				{isMobile ? (
					<button
						type="button"
						onClick={onCloseMobile}
						aria-label="Cerrar menú de navegación"
						className="text-sidebar-foreground/80 hover:bg-sidebar-accent inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md hover:text-white"
					>
						<X className="h-4 w-4" aria-hidden="true" />
					</button>
				) : (
					<button
						type="button"
						onClick={onToggleCollapse}
						aria-expanded={!collapsed}
						aria-label={collapsed ? 'Expandir menú lateral' : 'Contraer menú lateral'}
						title={collapsed ? 'Expandir menú lateral' : 'Contraer menú lateral'}
						className="text-sidebar-foreground/80 hover:bg-sidebar-accent inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-md hover:text-white"
					>
						{collapsed ? (
							<PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
						) : (
							<PanelLeftClose className="h-4 w-4" aria-hidden="true" />
						)}
					</button>
				)}
			</div>

			{/* Navegación modular estilo GLPI */}
			<nav
				aria-label={isMobile ? 'Navegación principal móvil' : 'Navegación principal'}
				className="flex-1 space-y-3 overflow-y-auto px-2.5 py-3"
			>
				<div>
					{collapsed && !isMobile ? (
						<Tooltip>
							<TooltipTrigger asChild>{homeLink}</TooltipTrigger>
							<TooltipContent side="right">{glpiHomeItem.title}</TooltipContent>
						</Tooltip>
					) : (
						homeLink
					)}
				</div>

				<ul className="space-y-1.5">
					{visibleGroups.map(group => {
						const isGroupOpen = isGroupExpanded(group.id)
						const isGroupActive = activeGroupId === group.id
						const groupPanelId = `${isMobile ? 'mobile' : 'desktop'}-sidebar-group-${group.id}`

						const groupTrigger = (
							<button
								type="button"
								onClick={() => toggleGroup(group.id)}
								aria-expanded={collapsed && !isMobile ? false : isGroupOpen}
								aria-controls={groupPanelId}
								className={cn(
									'flex w-full cursor-pointer items-center rounded-lg px-3 py-2 text-left text-xs font-semibold tracking-wider uppercase transition-colors',
									collapsed && !isMobile
										? 'justify-center px-2'
										: 'justify-between gap-2',
									isGroupActive
										? 'bg-sidebar-accent/80 text-white'
										: 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-white'
								)}
							>
								<span className="flex min-w-0 items-center gap-2.5">
									<Icon
										name={group.icon}
										className="h-4 w-4 shrink-0"
										aria-hidden="true"
									/>
									{(!collapsed || isMobile) && (
										<span className="truncate">{group.label}</span>
									)}
								</span>
								{(!collapsed || isMobile) && (
									<ChevronDown
										aria-hidden="true"
										className={cn(
											'h-3.5 w-3.5 shrink-0 transition-transform duration-200',
											isGroupOpen && 'rotate-180'
										)}
									/>
								)}
							</button>
						)

						return (
							<li key={group.id}>
								{collapsed && !isMobile ? (
									<Tooltip>
										<TooltipTrigger asChild>{groupTrigger}</TooltipTrigger>
										<TooltipContent side="right">{group.label}</TooltipContent>
									</Tooltip>
								) : (
									groupTrigger
								)}

								{(!collapsed || isMobile) && isGroupOpen && (
									<ul
										id={groupPanelId}
										className="border-sidebar-border mt-1 ml-3.5 space-y-0.5 border-l pl-2.5"
									>
										{group.navs.map(item => {
											const active = isNavPathActive(
												location.pathname,
												item.path,
												item.exactMatch
											)
											const isItemPending = pendingPath === item.path && !active
											return (
												<li key={item.path}>
													<Link
														to={item.path}
														title={item.desc}
														aria-current={active ? 'page' : undefined}
														onClick={event =>
															handleLinkClick(event, item.path)
														}
														onMouseEnter={() =>
															prefetchRoute(item.path)
														}
														onFocus={() => prefetchRoute(item.path)}
														onPointerDown={() =>
															prefetchRoute(item.path)
														}
														className={cn(
															'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition-colors',
															active
																? 'bg-naranja font-medium text-white shadow-xs'
																: isItemPending
																	? 'bg-sidebar-accent/80 text-white'
																	: 'text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-white'
														)}
													>
														{item.icon && (
															<Icon
																name={item.icon}
																className="h-3.5 w-3.5 shrink-0"
																aria-hidden="true"
															/>
														)}
														<span className="truncate">
															{item.title}
														</span>
														{isItemPending && (
															<Loader2
																className="ml-auto h-3.5 w-3.5 shrink-0 animate-spin"
																aria-hidden="true"
															/>
														)}
													</Link>
												</li>
											)
										})}
									</ul>
								)}
							</li>
						)
					})}
				</ul>
			</nav>
		</div>
	)
}

export const Sidebar = memo(
	({ collapsed, mobileOpen, onToggleCollapse, onCloseMobile }: SidebarProps) => {
		const location = useLocation()
		const prevPathnameRef = useRef(location.pathname)

		useEffect(() => {
			if (prevPathnameRef.current !== location.pathname) {
				prevPathnameRef.current = location.pathname
				onCloseMobile()
			}
		}, [location.pathname, onCloseMobile])

		useEffect(() => {
			if (!mobileOpen) return
			const handleKeyDown = (event: KeyboardEvent) => {
				if (event.key === 'Escape') {
					onCloseMobile()
				}
			}
			window.addEventListener('keydown', handleKeyDown)
			return () => window.removeEventListener('keydown', handleKeyDown)
		}, [mobileOpen, onCloseMobile])

		return (
			<>
				{/* Sidebar persistente de escritorio */}
				<aside
					data-tour="sidebar"
					aria-label="Barra lateral de módulos"
					className={cn(
						'bg-sidebar text-sidebar-foreground border-sidebar-border hidden shrink-0 flex-col border-r transition-[width] duration-200 md:sticky md:top-0 md:flex md:h-dvh',
						collapsed ? 'w-16' : 'w-64'
					)}
				>
					<SidebarContent
						collapsed={collapsed}
						onToggleCollapse={onToggleCollapse}
						onCloseMobile={onCloseMobile}
					/>
				</aside>

				{/* Drawer accesible móvil */}
				{mobileOpen && (
					<>
						<button
							type="button"
							aria-label="Cerrar menú lateral"
							onClick={onCloseMobile}
							className="fixed inset-0 z-40 bg-black/50 md:hidden"
						/>
						<aside
							id="mobile-sidebar"
							aria-label="Barra lateral móvil"
							className="bg-sidebar text-sidebar-foreground border-sidebar-border fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col border-r shadow-2xl md:hidden"
						>
							<SidebarContent
								collapsed={false}
								isMobile
								onToggleCollapse={onToggleCollapse}
								onCloseMobile={onCloseMobile}
							/>
						</aside>
					</>
				)}
			</>
		)
	}
)

Sidebar.displayName = 'Sidebar'
