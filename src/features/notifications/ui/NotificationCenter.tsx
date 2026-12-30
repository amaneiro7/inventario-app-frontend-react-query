import { Link } from 'react-router-dom'
import {
	AlertTriangle,
	Bell,
	CheckCheck,
	Clock,
	Info,
	Loader2,
	RefreshCw,
	ShieldAlert
} from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger
} from '@/shared/ui/DropdownMenu'
import type { AppNotification } from '../model/buildNotifications'
import { useNotificationCenter } from '../model/useNotificationCenter'

function NotificationIcon({ item }: { item: AppNotification }) {
	if (item.category === 'sla' && item.severity === 'danger') {
		return (
			<ShieldAlert
				className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400"
				aria-hidden="true"
			/>
		)
	}
	if (item.severity === 'danger') {
		return (
			<AlertTriangle
				className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400"
				aria-hidden="true"
			/>
		)
	}
	if (item.severity === 'warning') {
		return (
			<Clock
				className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
				aria-hidden="true"
			/>
		)
	}
	return (
		<Info
			className="text-azul dark:text-azul-300 mt-0.5 h-4 w-4 shrink-0"
			aria-hidden="true"
		/>
	)
}

/**
 * Campana de notificaciones in-app en la cabecera con alertas de tickets, SLA,
 * aprobaciones pendientes y tareas activas.
 */
export function NotificationCenter() {
	const {
		notifications,
		unreadCount,
		urgentCount,
		isLoading,
		isFetching,
		hasAnySource,
		canCheckTickets,
		canCheckTodos,
		isSeen,
		markAsSeen,
		markAllAsSeen,
		refresh
	} = useNotificationCenter()

	if (!hasAnySource) {
		return null
	}

	const badgeText = unreadCount > 9 ? '9+' : String(unreadCount)

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<button
					type="button"
					aria-label={
						unreadCount > 0
							? `Notificaciones (${unreadCount} sin leer)`
							: 'Notificaciones'
					}
					title="Notificaciones"
					className="border-border bg-muted/70 text-foreground hover:bg-muted relative inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/20"
				>
					<Bell className="h-4 w-4" aria-hidden="true" />
					{unreadCount > 0 && (
						<span
							aria-hidden="true"
							className={cn(
								'absolute -top-1.5 -right-1.5 inline-flex min-w-4 items-center justify-center rounded-full px-1 text-[10px] leading-4 font-bold text-white shadow-xs',
								urgentCount > 0 ? 'bg-red-600' : 'bg-naranja'
							)}
						>
							{badgeText}
						</span>
					)}
				</button>
			</DropdownMenuTrigger>

			<DropdownMenuContent align="end" className="w-80 p-0 sm:w-96">
				<div className="border-border flex items-center justify-between gap-2 border-b px-3 py-2.5">
					<div className="min-w-0">
						<p className="text-foreground text-sm font-semibold">Notificaciones</p>
						<p className="text-muted-foreground text-[11px]">
							{unreadCount > 0
								? `${unreadCount} sin leer`
								: 'Sin alertas pendientes sin leer'}
						</p>
					</div>

					<div className="flex shrink-0 items-center gap-1">
						{unreadCount > 0 && (
							<button
								type="button"
								onClick={markAllAsSeen}
								className="text-azul dark:text-azul-300 hover:bg-muted inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors"
							>
								<CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
								<span>Marcar leídas</span>
							</button>
						)}
						<button
							type="button"
							onClick={refresh}
							disabled={isFetching}
							aria-label="Actualizar notificaciones"
							title="Actualizar notificaciones"
							className="text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md transition-colors disabled:opacity-50"
						>
							<RefreshCw
								className={cn('h-3.5 w-3.5', isFetching && 'animate-spin')}
								aria-hidden="true"
							/>
						</button>
					</div>
				</div>

				<div className="divide-border max-h-96 divide-y overflow-y-auto">
					{isLoading ? (
						<div className="text-muted-foreground flex items-center justify-center gap-2 px-4 py-8 text-xs">
							<Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
							<span>Cargando notificaciones...</span>
						</div>
					) : notifications.length === 0 ? (
						<div className="text-muted-foreground px-4 py-8 text-center text-xs">
							<Bell
								className="mx-auto mb-2 h-6 w-6 opacity-40"
								aria-hidden="true"
							/>
							<p>Todo al día. No tienes alertas pendientes.</p>
						</div>
					) : (
						notifications.map(item => {
							const unread = !isSeen(item.id)
							return (
								<DropdownMenuItem
									key={item.id}
									asChild
									className={cn(
										'cursor-pointer items-start gap-2.5 rounded-none px-3 py-2.5 whitespace-normal',
										unread && 'bg-azul/5 dark:bg-azul-400/10'
									)}
									onSelect={() => markAsSeen(item.id)}
								>
									<Link to={item.to}>
										<NotificationIcon item={item} />
										<div className="min-w-0 flex-1 space-y-0.5">
											<div className="flex items-start justify-between gap-2">
												<span
													className={cn(
														'text-xs leading-snug',
														unread
															? 'text-foreground font-semibold'
															: 'text-foreground/85 font-medium'
													)}
												>
													{item.title}
												</span>
												{unread && (
													<span
														aria-hidden="true"
														className={cn(
															'mt-1 h-2 w-2 shrink-0 rounded-full',
															item.severity === 'danger'
																? 'bg-red-600'
																: 'bg-naranja'
														)}
													/>
												)}
											</div>
											<p className="text-muted-foreground line-clamp-2 text-[11px]">
												{item.description}
											</p>
											{item.timestamp && (
												<p className="text-muted-foreground/80 text-[10px]">
													{formatDateTime(item.timestamp)}
												</p>
											)}
										</div>
									</Link>
								</DropdownMenuItem>
							)
						})
					)}
				</div>

				{(canCheckTickets || canCheckTodos) && (
					<>
						<DropdownMenuSeparator className="my-0" />
						<div className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
							{canCheckTickets ? (
								<DropdownMenuItem asChild className="cursor-pointer px-2 py-1">
									<Link
										to="/tickets"
										className="text-azul dark:text-azul-300 font-medium"
									>
										Ver tickets
									</Link>
								</DropdownMenuItem>
							) : (
								<span />
							)}
							{canCheckTodos && (
								<DropdownMenuItem asChild className="cursor-pointer px-2 py-1">
									<Link
										to="/todos"
										className="text-azul dark:text-azul-300 font-medium"
									>
										Ver tareas
									</Link>
								</DropdownMenuItem>
							)}
						</div>
					</>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	)
}
