import { memo, useRef } from 'react'
import { Plus, Ticket } from 'lucide-react'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import type { ModalRef } from '@/shared/ui/Modal/Modal'
import { TicketCreateModal } from '../TicketCreateModal/index'
import { TicketPortalDetailView } from '../TicketPortalDetailView'
import { usePortalTickets } from './model/usePortalTickets'
import { PortalTicketsFilters } from './ui/PortalTicketsFilters'
import { PortalTicketsList } from './ui/PortalTicketsList'

interface PortalTicketsSectionProps {
	showHeading?: boolean
}

export const PortalTicketsSection = memo(({ showHeading = true }: PortalTicketsSectionProps) => {
	const createDialogRef = useRef<ModalRef>(null)
	const {
		canCreate,
		selectedTicketId,
		statusFilter,
		searchInput,
		page,
		setPage,
		tickets,
		info,
		isLoading,
		isFetching,
		handleStatusChange,
		handleSearchChange,
		openTicket,
		closeTicket
	} = usePortalTickets()

	if (selectedTicketId) {
		return <TicketPortalDetailView ticketId={selectedTicketId} onBack={closeTicket} />
	}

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

					<PortalTicketsFilters
						statusFilter={statusFilter}
						searchInput={searchInput}
						onStatusChange={handleStatusChange}
						onSearchChange={handleSearchChange}
					/>

					<PortalTicketsList
						tickets={tickets}
						isLoading={isLoading}
						canCreate={canCreate}
						page={page}
						info={info}
						onOpenTicket={openTicket}
						onPageChange={setPage}
					/>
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
