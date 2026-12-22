import { useId } from 'react'
import { Badge } from '@/shared/ui/Badge'
import { IconButton } from '@/shared/ui/Button'
import { CardDetail } from '@/shared/ui/DescriptionList/CardDetail'
import { DetailItem } from '@/shared/ui/DescriptionList/DetailItem'
import { DetailModalWrapper } from '@/shared/ui/DescriptionList/DetailModalWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { Dialog } from '@/shared/ui/Modal/Modal'
import {
	formatTicketDate,
	resolveTicketPriorityVariant,
	resolveTicketStatusVariant
} from '../model/ticketMapper'
import { type TicketRecord } from '../model/ticketTypes'

interface TicketDetailModalProps {
	ticket: TicketRecord | null
	onClose: () => void
}

export function TicketDetailModal({ ticket, onClose }: TicketDetailModalProps) {
	const titleId = useId()

	return (
		<Dialog
			open={Boolean(ticket)}
			onOpenChange={open => {
				if (!open) onClose()
			}}
			size="xl"
			ariaLabelledBy={titleId}
		>
			{ticket && (
				<DetailModalWrapper className="p-4 sm:p-6">
					<header className="border-border mb-4 flex items-start justify-between gap-3 border-b pb-4">
						<div className="space-y-1.5">
							<div className="flex flex-wrap items-center gap-2">
								<h2 id={titleId} className="text-foreground text-lg font-bold">
									Ticket #{ticket.id} — {ticket.requesterName}
								</h2>
								<Badge
									variant={resolveTicketStatusVariant(ticket.status)}
									size="sm"
								>
									{ticket.status}
								</Badge>
								<Badge
									variant={resolveTicketPriorityVariant(ticket.priority)}
									size="sm"
								>
									{ticket.priority}
								</Badge>
								{ticket.isOverdue && (
									<Badge variant="danger-soft" size="sm">
										SLA Vencido
									</Badge>
								)}
							</div>
							<p className="text-muted-foreground text-xs">
								{ticket.groupName} · {ticket.locationZone}
							</p>
						</div>

						<IconButton
							label="Cerrar detalle del ticket"
							color="ghost"
							size="sm"
							onClick={onClose}
							icon={<Icon name="x" aria-hidden="true" className="h-4 w-4" />}
						/>
					</header>

					<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
						<CardDetail
							title="Solicitante y Asignación"
							icon={<Icon name="user" aria-hidden="true" className="h-5 w-5" />}
						>
							<DetailItem label="Solicitante" value={ticket.requesterName} />
							<DetailItem label="Usuario dominio" value={ticket.title || '—'} />
							<DetailItem label="Teléfono" value={ticket.requesterPhone || '—'} />
							<DetailItem label="Zona / Agencia" value={ticket.locationZone} />
							<DetailItem label="Grupo asignado" value={ticket.groupName} />
							<DetailItem label="Asignado a" value={ticket.assignedToName} />
							<DetailItem label="Ejecutado por" value={ticket.executedByName} />
						</CardDetail>

						<CardDetail
							title="Cronología y Clasificación"
							icon={<Icon name="clock" aria-hidden="true" className="h-5 w-5" />}
						>
							<DetailItem label="Tipo de caso" value={ticket.caseTypeLabel} />
							<DetailItem
								label="Fecha de creación"
								value={formatTicketDate(ticket.createdAt)}
							/>
							<DetailItem
								label="Fecha límite"
								value={formatTicketDate(ticket.dueAt)}
							/>
							<DetailItem
								label="Fecha culminación"
								value={formatTicketDate(ticket.completedAt)}
							/>
							<DetailItem
								label="Caso padre"
								value={ticket.parentCode ? `#${ticket.parentCode}` : 'No aplica'}
							/>
						</CardDetail>

						<CardDetail
							title="Descripción y Seguimiento"
							icon={<Icon name="scrollText" aria-hidden="true" className="h-5 w-5" />}
							className="md:col-span-2"
						>
							<div className="space-y-3 text-xs">
								<div>
									<p className="text-azul dark:text-azul-300 mb-1 font-semibold">
										Descripción:
									</p>
									<p className="text-foreground bg-muted/50 rounded-lg p-3 whitespace-pre-line">
										{ticket.description || 'Sin descripción registrada.'}
									</p>
								</div>
								{ticket.comments && (
									<div>
										<p className="text-azul dark:text-azul-300 mb-1 font-semibold">
											Comentarios:
										</p>
										<p className="text-foreground bg-muted/50 rounded-lg p-3 whitespace-pre-line">
											{ticket.comments}
										</p>
									</div>
								)}
								{ticket.observations && (
									<div>
										<p className="text-azul dark:text-azul-300 mb-1 font-semibold">
											Observaciones:
										</p>
										<p className="text-foreground bg-muted/50 rounded-lg p-3 whitespace-pre-line">
											{ticket.observations}
										</p>
									</div>
								)}
							</div>
						</CardDetail>
					</div>
				</DetailModalWrapper>
			)}
		</Dialog>
	)
}
