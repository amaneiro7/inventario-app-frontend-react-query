import { TICKET_ACTIVITY_TYPE_LABELS } from '@/entities/ticket/domain/ticket.enums'
import type {
	TicketActivityDto,
	TicketAttachmentDto
} from '@/entities/ticket/domain/ticket.types'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import { Card, CardContent } from '@/shared/ui/Card'
import { TicketAttachmentsPanel } from '../../TicketAttachmentsPanel'

interface PortalDetailSidebarProps {
	ticketId: string
	attachments: TicketAttachmentDto[]
	activities: TicketActivityDto[]
	canUpload: boolean
}

/**
 * Barra lateral con adjuntos e historial reciente del ticket en el portal.
 */
export const PortalDetailSidebar = ({
	ticketId,
	attachments,
	activities,
	canUpload
}: PortalDetailSidebarProps) => {
	return (
		<div className="space-y-5">
			<Card>
				<CardContent className="p-5">
					<TicketAttachmentsPanel
						ticketId={ticketId}
						attachments={attachments}
						canUpload={canUpload}
					/>
				</CardContent>
			</Card>

			<Card>
				<CardContent className="space-y-3 p-5">
					<h3 className="text-foreground text-sm font-semibold">Historial reciente</h3>
					{activities.length === 0 ? (
						<p className="text-muted-foreground text-xs">
							Sin movimientos registrados.
						</p>
					) : (
						<ol className="border-border space-y-3 border-l pl-3 text-xs">
							{activities.map(activity => (
								<li key={activity.id} className="space-y-0.5">
									<p className="text-foreground font-semibold">
										{TICKET_ACTIVITY_TYPE_LABELS[activity.activityType] ??
											activity.activityType}
									</p>
									{activity.description && (
										<p className="text-muted-foreground">
											{activity.description}
										</p>
									)}
									<p className="text-muted-foreground text-[11px]">
										{formatDateTime(activity.createdAt)}
									</p>
								</li>
							))}
						</ol>
					)}
				</CardContent>
			</Card>
		</div>
	)
}
