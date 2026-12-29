import {
	TICKET_PRIORITY_BADGE_VARIANT,
	TICKET_PRIORITY_LABELS,
	TICKET_STATUS_BADGE_VARIANT,
	TICKET_STATUS_LABELS
} from '@/entities/ticket/domain/ticket.enums'
import type { TicketDetailDto } from '@/entities/ticket/domain/ticket.types'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import { Badge } from '@/shared/ui/Badge'
import { Card, CardContent } from '@/shared/ui/Card'

interface PortalDetailHeaderCardProps {
	ticket: TicketDetailDto
}

/**
 * Tarjeta principal de cabecera del ticket en el portal de usuario.
 */
export const PortalDetailHeaderCard = ({ ticket }: PortalDetailHeaderCardProps) => {
	return (
		<Card>
			<CardContent className="space-y-4 p-6">
				<div className="flex flex-wrap items-center gap-2">
					<span className="text-muted-foreground font-mono text-xs font-semibold">
						{ticket.code}
					</span>
					<Badge variant={TICKET_STATUS_BADGE_VARIANT[ticket.status]} size="sm">
						{TICKET_STATUS_LABELS[ticket.status]}
					</Badge>
					<Badge variant={TICKET_PRIORITY_BADGE_VARIANT[ticket.priority]} size="sm">
						Prioridad: {TICKET_PRIORITY_LABELS[ticket.priority]}
					</Badge>
				</div>

				<div className="space-y-1">
					<h2 className="text-foreground text-xl font-bold">{ticket.title}</h2>
					<p className="text-muted-foreground text-xs">
						{[
							ticket.area?.name,
							ticket.category?.name,
							`Creado: ${formatDateTime(ticket.createdAt)}`
						]
							.filter(Boolean)
							.join(' · ')}
					</p>
				</div>

				<div className="border-border grid grid-cols-1 gap-3 border-t pt-4 text-xs sm:grid-cols-3">
					<div>
						<p className="text-muted-foreground">Equipo de atención</p>
						<p className="text-foreground font-semibold">
							{ticket.assignedUnidad?.name ?? 'Pendiente de asignación'}
						</p>
					</div>
					<div>
						<p className="text-muted-foreground">Especialista asignado</p>
						<p className="text-foreground font-semibold">
							{ticket.assignedTo?.userName ?? 'Sin asignar'}
						</p>
					</div>
					<div>
						<p className="text-muted-foreground">Ubicación / Contacto</p>
						<p className="text-foreground font-semibold">
							{[ticket.location?.name, ticket.locationDetail, ticket.contactPhone]
								.filter(Boolean)
								.join(' · ') || '—'}
						</p>
					</div>
				</div>
			</CardContent>
		</Card>
	)
}
