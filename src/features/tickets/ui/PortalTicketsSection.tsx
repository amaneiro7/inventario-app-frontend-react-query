import { memo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Plus, Search, Ticket } from 'lucide-react'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import {
	TICKET_PRIORITY_BADGE_VARIANT,
	TICKET_PRIORITY_LABELS,
	TICKET_STATUS_BADGE_VARIANT,
	TICKET_STATUS_LABELS,
	TicketStatusEnum
} from '@/entities/ticket/domain/ticket.enums'
import { useTicketsList } from '@/entities/ticket/infra/useTicketQueries'
import { PERMISSIONS } from '@/shared/config/permissions'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { Input } from '@/shared/ui/Input/Input'
import type { ModalRef } from '@/shared/ui/Modal/Modal'
import { cn } from '@/shared/lib/utils'
import { TicketCreateModal } from './TicketCreateModal'
import { TicketPortalDetailView } from './TicketPortalDetailView'

const STATUS_FILTERS: Array<{ value: TicketStatusEnum | ''; label: string }> = [
	{ value: '', label: 'Todos' },
	{ value: TicketStatusEnum.OPEN, label: 'Abiertos' },
	{ value: TicketStatusEnum.IN_PROGRESS, label: 'En progreso' },
	{ value: TicketStatusEnum.WAITING_USER, label: 'Esperando usuario' },
	{ value: TicketStatusEnum.PENDING_APPROVAL, label: 'Pend. aprobación' },
	{ value: TicketStatusEnum.RESOLVED, label: 'Resueltos' },
	{ value: TicketStatusEnum.CLOSED, label: 'Cerrados' }
]

interface PortalTicketsSectionProps {
	showHeading?: boolean
}

export const PortalTicketsSection = memo(({ showHeading = true }: PortalTicketsSectionProps) => {
	const [searchParams, setSearchParams] = useSearchParams()
	const createDialogRef = useRef<ModalRef>(null)

	const { hasPermission } = usePermissionCheck()
	const canCreate =
		hasPermission(PERMISSIONS.TICKETS.CREATE) &&
		hasPermission(PERMISSIONS.TICKET_CATALOG.READ_PORTAL)

	const selectedTicketId = searchParams.get('ticket')
	const [statusFilter, setStatusFilter] = useState<TicketStatusEnum | ''>('')
	const [searchInput, setSearchInput] = useState('')
	const [debouncedSearch] = useDebounce(searchInput, 250)
	const [page, setPage] = useState(1)

	const { data, isLoading, isFetching } = useTicketsList(
		{
			view: 'my',
			status: statusFilter,
			search: debouncedSearch,
			page,
			pageSize: 15
		},
		!selectedTicketId
	)

	const openTicket = (id: string) => {
		const next = new URLSearchParams(searchParams)
		next.set('ticket', id)
		setSearchParams(next)
	}

	const closeTicket = () => {
		const next = new URLSearchParams(searchParams)
		next.delete('ticket')
		setSearchParams(next)
	}

	if (selectedTicketId) {
		return <TicketPortalDetailView ticketId={selectedTicketId} onBack={closeTicket} />
	}

	const tickets = data?.data ?? []
	const info = data?.info ?? { total: 0, page: 1, totalPage: 1 }

	return (
		<div className="space-y-4">
			<Card>
				<CardContent className="space-y-4 p-5 sm:p-6">
					<div className="flex flex-wrap items-center justify-between gap-3">
						{showHeading ? (
							<div className="flex items-center gap-2.5">
								<div className="bg-azul/10 text-azul dark:bg-azul-300/15 dark:text-azul-300 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
									<Ticket className="h-5 w-5" aria-hidden="true" />
								</div>
								<div>
									<h2 className="text-foreground text-base font-semibold sm:text-lg">
										Mis Solicitudes de Soporte
									</h2>
									<p className="text-muted-foreground text-xs">
										{info.total} solicitud(es) registrada(s)
										{isFetching && !isLoading ? ' · Actualizando...' : ''}
									</p>
								</div>
							</div>
						) : (
							<div />
						)}

						{canCreate && (
							<div data-tour="portal-new-ticket">
								<Button
									type="button"
									color="orange"
									size="content"
									buttonSize="medium"
									text="Nueva Solicitud"
									onClick={() => createDialogRef.current?.handleOpen()}
									icon={<Plus className="h-4 w-4" aria-hidden />}
								/>
							</div>
						)}
					</div>

					<div
						data-tour="portal-filters"
						className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
					>
						<fieldset className="flex flex-wrap gap-1.5">
							<legend className="sr-only">Filtrar solicitudes por estado</legend>
							{STATUS_FILTERS.map(filter => {
								const isActive = statusFilter === filter.value
								return (
									<button
										key={filter.value || 'ALL'}
										type="button"
										aria-pressed={isActive}
										onClick={() => {
											setStatusFilter(filter.value)
											setPage(1)
										}}
										className={cn(
											'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
											isActive
												? 'border-azul bg-azul text-white dark:border-azul-400'
												: 'border-border bg-background hover:bg-muted'
										)}
									>
										{filter.label}
									</button>
								)
							})}
						</fieldset>

						<div className="w-full lg:w-64">
							<Input
								id="portal-tickets-search"
								name="search"
								type="search"
								label="Buscar solicitud"
								value={searchInput}
								placeholder="Código o asunto..."
								leftIcon={
									<Search
										className="text-muted-foreground h-4 w-4"
										aria-hidden="true"
									/>
								}
								onChange={event => {
									setSearchInput(event.target.value)
									setPage(1)
								}}
							/>
						</div>
					</div>

					{isLoading ? (
						<p className="text-muted-foreground py-8 text-center text-sm">
							Cargando tus solicitudes...
						</p>
					) : tickets.length === 0 ? (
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
					) : (
						<ul
							data-tour="portal-tickets-list"
							className="divide-border border-border divide-y rounded-xl border"
						>
							{tickets.map(ticket => (
								<li key={ticket.id}>
									<button
										type="button"
										onClick={() => openTicket(ticket.id)}
										className="hover:bg-muted/40 flex w-full flex-col gap-2 px-4 py-3.5 text-left transition-colors sm:flex-row sm:items-center sm:justify-between"
									>
										<div className="min-w-0 space-y-1">
											<div className="flex flex-wrap items-center gap-2">
												<span className="text-muted-foreground font-mono text-xs font-semibold">
													{ticket.code}
												</span>
												<Badge
													variant={
														TICKET_STATUS_BADGE_VARIANT[ticket.status]
													}
													size="sm"
												>
													{TICKET_STATUS_LABELS[ticket.status]}
												</Badge>
												<Badge
													variant={
														TICKET_PRIORITY_BADGE_VARIANT[
															ticket.priority
														]
													}
													size="sm"
												>
													{TICKET_PRIORITY_LABELS[ticket.priority]}
												</Badge>
												{ticket.status === TicketStatusEnum.RESOLVED && (
													<Badge variant="success-soft" size="sm">
														Pendiente de cierre / calificación
													</Badge>
												)}
												{ticket.status ===
													TicketStatusEnum.WAITING_USER && (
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
					)}

					{info.totalPage > 1 && (
						<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
							<span className="text-muted-foreground">
								Página {info.page} de {info.totalPage}
							</span>
							<div className="flex items-center gap-1.5">
								<button
									type="button"
									disabled={page <= 1}
									onClick={() => setPage(p => Math.max(1, p - 1))}
									className="border-border hover:bg-muted inline-flex items-center gap-1 rounded-md border px-2.5 py-1 disabled:opacity-50"
								>
									<ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
									Anterior
								</button>
								<button
									type="button"
									disabled={page >= info.totalPage}
									onClick={() => setPage(p => Math.min(info.totalPage, p + 1))}
									className="border-border hover:bg-muted inline-flex items-center gap-1 rounded-md border px-2.5 py-1 disabled:opacity-50"
								>
									Siguiente
									<ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
								</button>
							</div>
						</div>
					)}
				</CardContent>
			</Card>

			{canCreate && (
				<TicketCreateModal
					dialogRef={createDialogRef}
					mode="portal"
					onClose={() => createDialogRef.current?.handleClose()}
					onCreated={created => openTicket(created.id)}
				/>
			)}
		</div>
	)
})

PortalTicketsSection.displayName = 'PortalTicketsSection'
