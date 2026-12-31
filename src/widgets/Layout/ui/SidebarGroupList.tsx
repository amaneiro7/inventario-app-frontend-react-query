import { type MouseEvent, memo } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, Loader2 } from 'lucide-react'
import { type GlpiNavigationGroup, isNavPathActive } from '@/app/providers/routes/navigation'
import { prefetchRoute } from '@/app/providers/routes/routePrefetch'
import { cn } from '@/shared/lib/utils'
import { Icon } from '@/shared/ui/icon/Icon'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/Tooltip'

interface SidebarGroupListProps {
	groups: GlpiNavigationGroup[]
	pathname: string
	pendingPath: string | null
	activeGroupId: string | null
	collapsed: boolean
	isMobile: boolean
	isGroupExpanded: (groupId: string) => boolean
	onToggleGroup: (groupId: string) => void
	onLinkClick: (event: MouseEvent<HTMLAnchorElement>, path: string) => void
}

export const SidebarGroupList = memo(
	({
		groups,
		pathname,
		pendingPath,
		activeGroupId,
		collapsed,
		isMobile,
		isGroupExpanded,
		onToggleGroup,
		onLinkClick
	}: SidebarGroupListProps) => (
		<ul className="space-y-1.5">
			{groups.map(group => {
				const isGroupOpen = isGroupExpanded(group.id)
				const isGroupActive = activeGroupId === group.id
				const groupPanelId = `${isMobile ? 'mobile' : 'desktop'}-sidebar-group-${group.id}`

				const groupTrigger = (
					<button
						type="button"
						onClick={() => onToggleGroup(group.id)}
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
							<Icon name={group.icon} className="h-4 w-4 shrink-0" aria-hidden="true" />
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
										pathname,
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
												onClick={event => onLinkClick(event, item.path)}
												onMouseEnter={() => prefetchRoute(item.path)}
												onFocus={() => prefetchRoute(item.path)}
												onPointerDown={() => prefetchRoute(item.path)}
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
												<span className="truncate">{item.title}</span>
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
	)
)

SidebarGroupList.displayName = 'SidebarGroupList'
