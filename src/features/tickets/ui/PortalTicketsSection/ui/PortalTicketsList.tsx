import { memo } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
	TICKET_PRIORITY_BADGE_VARIANT,
	TICKET_PRIORITY_LABELS,
	TICKET_STATUS_BADGE_VARIANT,
	TICKET_STATUS_LABELS,
	TicketStatusEnum
} from '@/entities/ticket/domain/ticket.enums'
import type { TicketDto } from '@/entities/ticket/domain/ticket.types'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import { Badge } from '@/shared/ui/Badge'

interface PortalTicketsListProps {
	tickets: TicketDto[]
	isLoading: boolean
	canCreate: boolean
	page: number
	info: { total: number; page: number; totalPage: number }
	onOpenTicket: (id: string) => void
	onPageChange: (updater: (prev: number) => number) => void
}

/**
 * Listado paginado de solicitudes del usuario con estados de carga y vacío.
 */
export const PortalTicketsList = memo(
	({
		tickets,
		isLoading,
		canCreate,
		page,
		info,
		onOpenTicket,
		onPageChange
	}: PortalTicketsListProps) => {
		if (isLoading) {
			return (
				<p className="text-muted-foreground py-8 text-center text-sm">
					Cargando tus solicitudes...
				</p>
			)
		}

		if (tickets.length === 0) {
			return (
				<div className="border-border rounded-xl border border-dashed px-6 py-10 text-center">
					<p className="text-foreground text-sm font-semibold">
						No tienes solicitudes para mostrar
					</p>
					<p className="text-muted-foreground mt-1 text-xs">
						{canCreate
							? 'Crea una nueva solicitud para recibir soporte técnico.'
							: 'No hay tickets asociados a tu cuenta en este filtro.'}
					</p>
				</div>
			)
		}

		return (
			<>
				<ul
					data-tour="portal-tickets-list"
					className="divide-border border-border divide-y rounded-xl border"
				>
					{tickets.map(ticket => (
						<li key={ticket.id}>
							<button
								type="button"
								onClick={() => onOpenTicket(ticket.id)}
								className="hover:bg-muted/40 flex w-full flex-col gap-2 px-4 py-3.5 text-left transition-colors sm:flex-row sm:items-center sm:justify-between"
							>
								<div className="min-w-0 space-y-1">
									<div className="flex flex-wrap items-center gap-2">
										<span className="text-muted-foreground font-mono text-xs font-semibold">
											{ticket.code}
										</span>
										<Badge
											variant={TICKET_STATUS_BADGE_VARIANT[ticket.status]}
											size="sm"
										>
											{TICKET_STATUS_LABELS[ticket.status]}
										</Badge>
										<Badge
											variant={TICKET_PRIORITY_BADGE_VARIANT[ticket.priority]}
											size="sm"
										>
											{TICKET_PRIORITY_LABELS[ticket.priority]}
										</Badge>
										{ticket.status === TicketStatusEnum.RESOLVED && (
											<Badge variant="success-soft" size="sm">
												Pendiente de cierre / calificación
											</Badge>
										)}
										{ticket.status === TicketStatusEnum.WAITING_USER && (
											<Badge variant="warning-soft" size="sm">
												Requiere tu respuesta
											</Badge>
										)}
									</div>
									<p className="text-foreground truncate text-sm font-semibold">
										{ticket.title}
									</p>
									<p className="text-muted-foreground text-xs">
										{[ticket.area?.name, ticket.category?.name]
											.filter(Boolean)
											.join(' · ') || 'Solicitud de soporte'}
									</p>
								</div>

								<span className="text-muted-foreground shrink-0 text-xs">
									{formatDateTime(ticket.updatedAt)}
								</span>
							</button>
						</li>
					))}
				</ul>

				{info.totalPage > 1 && (
					<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
						<span className="text-muted-foreground">
							Página {info.page} de {info.totalPage}
						</span>
						<div className="flex items-center gap-1.5">
							<button
								type="button"
								disabled={page <= 1}
								onClick={() => onPageChange(p => Math.max(1, p - 1))}
								className="border-border hover:bg-muted inline-flex items-center gap-1 rounded-md border px-2.5 py-1 disabled:opacity-50"
							>
								<ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
								Anterior
							</button>
							<button
								type="button"
								disabled={page >= info.totalPage}
								onClick={() => onPageChange(p => Math.min(info.totalPage, p + 1))}
								className="border-border hover:bg-muted inline-flex items-center gap-1 rounded-md border px-2.5 py-1 disabled:opacity-50"
							>
								Siguiente
								<ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
							</button>
						</div>
					</div>
				)}
			</>
		)
	}
)

PortalTicketsList.displayName = 'PortalTicketsList'
