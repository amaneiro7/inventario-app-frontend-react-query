import { memo } from 'react'
import { Link } from 'react-router-dom'
import {
	TICKET_ACTIVITY_TYPE_LABELS,
	TICKET_APPROVAL_STATUS_LABELS
} from '@/entities/ticket/domain/ticket.enums'
import type { TicketDetailDto } from '@/entities/ticket/domain/ticket.types'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import { Badge } from '@/shared/ui/Badge'
import { Card, CardContent } from '@/shared/ui/Card'
import { TicketAttachmentsPanel } from '../../TicketAttachmentsPanel'

interface TicketConsoleSidebarProps {
	ticket: TicketDetailDto
	isTerminal: boolean
}

/**
 * Barra lateral con metadatos, SLA, aprobaciones, adjuntos e historial de actividad.
 */
export const TicketConsoleSidebar = memo(
	({ ticket, isTerminal }: TicketConsoleSidebarProps) => {
		return (
			<div data-tour="ticket-sla-panel" className="space-y-5">
				<Card>
					<CardContent className="space-y-3 p-5 text-xs">
						<h3 className="text-foreground text-sm font-semibold">
							Información y SLA
						</h3>
						<dl className="space-y-2.5">
							<div>
								<dt className="text-muted-foreground">Solicitante</dt>
								<dd className="text-foreground font-semibold">
									{ticket.requester?.userName ?? '—'}
								</dd>
							</div>
							{ticket.affectedEmployee && (
								<div>
									<dt className="text-muted-foreground">Empleado afectado</dt>
									<dd className="text-foreground font-semibold">
										{`${ticket.affectedEmployee.name ?? ''} ${ticket.affectedEmployee.lastName ?? ''}`.trim() ||
											ticket.affectedEmployee.userName}
									</dd>
								</div>
							)}
							<div>
								<dt className="text-muted-foreground">Unidad asignada</dt>
								<dd className="text-foreground font-semibold">
									{ticket.assignedUnidad?.name ?? 'Sin asignar'}
								</dd>
							</div>
							<div>
								<dt className="text-muted-foreground">Agente asignado</dt>
								<dd className="text-foreground font-semibold">
									{ticket.assignedTo?.userName ?? 'Sin asignar'}
								</dd>
							</div>
							<div>
								<dt className="text-muted-foreground">Ubicación / Contacto</dt>
								<dd className="text-foreground font-medium">
									{[
										ticket.location?.name,
										ticket.locationDetail,
										ticket.contactPhone
									]
										.filter(Boolean)
										.join(' · ') || '—'}
								</dd>
							</div>
							{ticket.device && (
								<div>
									<dt className="text-muted-foreground">Equipo vinculado</dt>
									<dd>
										<Link
											to={`/device/${ticket.device.id}`}
											className="text-azul dark:text-azul-300 font-semibold hover:underline"
										>
											{ticket.device.computerName ||
												ticket.device.serial ||
												ticket.device.id}
										</Link>
									</dd>
								</div>
							)}
							{ticket.knownError && (
								<div>
									<dt className="text-muted-foreground">Error conocido</dt>
									<dd className="text-foreground font-medium">
										[{ticket.knownError.code}] {ticket.knownError.title}
									</dd>
								</div>
							)}
							<div className="border-border space-y-2 border-t pt-2.5">
								{ticket.slaResponseDueAt && (
									<div>
										<dt className="text-muted-foreground">
											Vence primera respuesta
										</dt>
										<dd className="font-semibold">
											{formatDateTime(ticket.slaResponseDueAt)}
										</dd>
									</div>
								)}
								{ticket.slaResolutionDueAt && (
									<div>
										<dt className="text-muted-foreground">Vence resolución</dt>
										<dd className="font-semibold">
											{formatDateTime(ticket.slaResolutionDueAt)}
										</dd>
									</div>
								)}
								{ticket.autoCloseAt && (
									<div>
										<dt className="text-muted-foreground">
											Autocierre programado
										</dt>
										<dd className="font-semibold">
											{formatDateTime(ticket.autoCloseAt)}
										</dd>
									</div>
								)}
							</div>
						</dl>
					</CardContent>
				</Card>

				{ticket.approvals.length > 0 && (
					<Card>
						<CardContent className="space-y-3 p-5 text-xs">
							<h3 className="text-foreground text-sm font-semibold">Aprobaciones</h3>
							<ul className="space-y-2">
								{ticket.approvals.map(app => (
									<li
										key={app.id}
										className="border-border space-y-1 rounded-lg border p-3"
									>
										<div className="flex items-center justify-between gap-2">
											<Badge
												variant={
													app.status === 'APPROVED'
														? 'success-soft'
														: app.status === 'REJECTED'
															? 'danger-soft'
															: 'warning-soft'
												}
												size="sm"
											>
												{TICKET_APPROVAL_STATUS_LABELS[app.status]}
											</Badge>
											{app.decidedAt && (
												<span className="text-muted-foreground text-[11px]">
													{formatDateTime(app.decidedAt)}
												</span>
											)}
										</div>
										<p className="text-muted-foreground">
											{app.approverUser?.userName ??
												app.approverUnidad?.name ??
												'Aprobador asignado'}
										</p>
										{app.comment && (
											<p className="text-foreground">{app.comment}</p>
										)}
									</li>
								))}
							</ul>
						</CardContent>
					</Card>
				)}

				<Card>
					<CardContent className="p-5">
						<TicketAttachmentsPanel
							ticketId={ticket.id}
							attachments={ticket.attachments}
							canUpload={!isTerminal}
						/>
					</CardContent>
				</Card>

				<Card>
					<CardContent className="space-y-3 p-5">
						<h3 className="text-foreground text-sm font-semibold">
							Historial de actividad
						</h3>
						{ticket.activities.length === 0 ? (
							<p className="text-muted-foreground text-xs">
								Sin movimientos registrados.
							</p>
						) : (
							<ol className="border-border space-y-3 border-l pl-3 text-xs">
								{ticket.activities.map(activity => (
									<li key={activity.id} className="space-y-0.5">
										<p className="text-foreground font-semibold">
											{TICKET_ACTIVITY_TYPE_LABELS[
												activity.activityType
											] ?? activity.activityType}
										</p>
										{activity.description && (
											<p className="text-muted-foreground">
												{activity.description}
											</p>
										)}
										<p className="text-muted-foreground text-[11px]">
											{[
												activity.actor?.userName,
												formatDateTime(activity.createdAt)
											]
												.filter(Boolean)
												.join(' · ')}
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
)

TicketConsoleSidebar.displayName = 'TicketConsoleSidebar'
