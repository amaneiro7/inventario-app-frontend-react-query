import { ChevronLeft, ChevronRight } from 'lucide-react'
import {
	TICKET_PRIORITY_BADGE_VARIANT,
	TICKET_PRIORITY_LABELS,
	TICKET_SLA_STATUS_BADGE_VARIANT,
	TICKET_SLA_STATUS_LABELS,
	TICKET_STATUS_BADGE_VARIANT,
	TICKET_STATUS_LABELS,
	TICKET_TYPE_LABELS
} from '@/entities/ticket/domain/ticket.enums'
import type { TicketDto } from '@/entities/ticket/domain/ticket.types'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import { Badge } from '@/shared/ui/Badge'

interface ConsoleTicketsTableProps {
	tickets: TicketDto[]
	info: {
		total: number
		page: number
		totalPage: number
	}
	page: number
	onPageChange: (nextPage: number) => void
	isLoading: boolean
	isError: boolean
	error: unknown
	onRetry: () => void
	onOpenTicket: (id: string) => void
}

/**
 * Tabla de resultados de tickets para la consola operativa y controles de paginación.
 */
export const ConsoleTicketsTable = ({
	tickets,
	info,
	page,
	onPageChange,
	isLoading,
	isError,
	error,
	onRetry,
	onOpenTicket
}: ConsoleTicketsTableProps) => {
	return (
		<>
			<div data-tour="tickets-table" className="border-border overflow-x-auto rounded-lg border">
				<table className="w-full min-w-220 text-left text-sm">
					<thead className="bg-muted/60 text-muted-foreground text-xs uppercase">
						<tr>
							<th className="w-36 px-3 py-2.5 font-semibold">Código / Tipo</th>
							<th className="px-3 py-2.5 font-semibold">Asunto / Clasificación</th>
							<th className="w-44 px-3 py-2.5 font-semibold">Estado / SLA</th>
							<th className="w-28 px-3 py-2.5 font-semibold">Prioridad</th>
							<th className="w-48 px-3 py-2.5 font-semibold">Unidad / Asignado</th>
							<th className="w-36 px-3 py-2.5 font-semibold">Actualizado</th>
						</tr>
					</thead>
					<tbody className="divide-border divide-y">
						{isLoading ? (
							<tr>
								<td
									colSpan={6}
									className="text-muted-foreground px-4 py-10 text-center text-sm"
								>
									Cargando tickets...
								</td>
							</tr>
						) : isError ? (
							<tr>
								<td
									colSpan={6}
									className="text-destructive px-4 py-10 text-center text-sm"
								>
									<p className="font-medium">
										{error instanceof Error
											? error.message
											: 'No se pudieron cargar los tickets.'}
									</p>
									<button
										type="button"
										onClick={onRetry}
										className="border-border bg-card text-foreground hover:bg-muted mt-3 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium"
									>
										Reintentar
									</button>
								</td>
							</tr>
						) : tickets.length === 0 ? (
							<tr>
								<td
									colSpan={6}
									className="text-muted-foreground px-4 py-10 text-center text-sm"
								>
									No se encontraron tickets para la vista y filtros seleccionados.
								</td>
							</tr>
						) : (
							tickets.map(ticket => (
								<tr
									key={ticket.id}
									className="hover:bg-muted/40 cursor-pointer transition-colors"
									onClick={() => onOpenTicket(ticket.id)}
								>
									<td className="space-y-0.5 px-3 py-3">
										<button
											type="button"
											onClick={event => {
												event.stopPropagation()
												onOpenTicket(ticket.id)
											}}
											className="text-azul dark:text-azul-300 font-mono text-xs font-bold hover:underline"
										>
											{ticket.code}
										</button>
										{ticket.type && (
											<p className="text-muted-foreground text-[11px]">
												{TICKET_TYPE_LABELS[ticket.type] ?? ticket.type}
											</p>
										)}
									</td>
									<td className="space-y-0.5 px-3 py-3 text-xs">
										<p className="text-foreground font-semibold">{ticket.title}</p>
										<p className="text-muted-foreground">
											{[
												ticket.area?.name,
												ticket.category?.name,
												ticket.requester?.userName
											]
												.filter(Boolean)
												.join(' · ')}
										</p>
									</td>
									<td
										className="space-y-1 px-3 py-3"
										aria-label={`${TICKET_STATUS_LABELS[ticket.status]}, SLA ${TICKET_SLA_STATUS_LABELS[ticket.slaStatus]}`}
									>
										<div>
											<Badge
												variant={TICKET_STATUS_BADGE_VARIANT[ticket.status]}
												size="sm"
											>
												{TICKET_STATUS_LABELS[ticket.status]}
											</Badge>
										</div>
										<div>
											<Badge
												variant={
													TICKET_SLA_STATUS_BADGE_VARIANT[
														ticket.slaStatus
													]
												}
												size="sm"
											>
												{TICKET_SLA_STATUS_LABELS[ticket.slaStatus]}
											</Badge>
										</div>
									</td>
									<td className="px-3 py-3">
										<Badge
											variant={TICKET_PRIORITY_BADGE_VARIANT[ticket.priority]}
											size="sm"
										>
											{TICKET_PRIORITY_LABELS[ticket.priority]}
										</Badge>
									</td>
									<td className="space-y-0.5 px-3 py-3 text-xs">
										<p className="text-foreground font-medium">
											{ticket.assignedUnidad?.name ?? 'Sin unidad'}
										</p>
										<p className="text-muted-foreground">
											{ticket.assignedTo?.userName ?? 'Sin asignar'}
										</p>
									</td>
									<td className="text-muted-foreground px-3 py-3 text-xs whitespace-nowrap">
										{formatDateTime(ticket.updatedAt)}
									</td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>

			{info.totalPage > 1 && (
				<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
					<span className="text-muted-foreground">
						Página {info.page} de {info.totalPage}
					</span>
					<div className="flex items-center gap-1.5">
						<button
							type="button"
							disabled={page <= 1}
							onClick={() => onPageChange(Math.max(1, page - 1))}
							className="border-border hover:bg-muted inline-flex items-center gap-1 rounded-md border px-2.5 py-1 disabled:opacity-50"
						>
							<ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
							Anterior
						</button>
						<button
							type="button"
							disabled={page >= info.totalPage}
							onClick={() => onPageChange(Math.min(info.totalPage, page + 1))}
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
