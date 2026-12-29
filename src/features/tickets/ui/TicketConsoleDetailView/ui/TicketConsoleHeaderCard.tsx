import { memo } from 'react'
import {
	ArrowRightLeft,
	CheckCircle2,
	CopyPlus,
	Hand,
	Pause,
	Play,
	RotateCcw,
	ShieldCheck,
	UserCheck,
	XCircle
} from 'lucide-react'
import {
	TICKET_PRIORITY_BADGE_VARIANT,
	TICKET_PRIORITY_LABELS,
	TICKET_SLA_STATUS_BADGE_VARIANT,
	TICKET_SLA_STATUS_LABELS,
	TICKET_STATUS_BADGE_VARIANT,
	TICKET_STATUS_LABELS,
	TICKET_TYPE_LABELS,
	TicketPriorityEnum
} from '@/entities/ticket/domain/ticket.enums'
import type { TicketDetailDto } from '@/entities/ticket/domain/ticket.types'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import type { TicketConsoleAction } from '../../TicketActionModals'

const CLAIM_BLOCKED_TOOLTIP = 'Este tipo de caso debe ser asignado por un coordinador'

interface TicketConsoleHeaderCardProps {
	ticket: TicketDetailDto
	permissions: {
		canClaim: boolean
		canAssign: boolean
		canUpdate: boolean
		canRedirect: boolean
		canResolve: boolean
		canClose: boolean
		canCancel: boolean
		canApprove: boolean
		isTerminal: boolean
		isResolved: boolean
		isPendingApproval: boolean
		isWaitingUser: boolean
		isOpenOrInProgress: boolean
		isSelfClaimBlocked: boolean
		canPauseOrChecklist: boolean
		canResumeOrReopen: boolean
		canChangePriority: boolean
	}
	isClaiming: boolean
	isResuming: boolean
	isClosing: boolean
	isUpdatingPriority: boolean
	onClaim: () => void
	onResume: () => void
	onCloseTicket: () => void
	onPriorityChange: (priority: TicketPriorityEnum) => void
	onOpenAction: (action: TicketConsoleAction) => void
	onOpenTicket: (id: string) => void
}

/**
 * Tarjeta superior con estado, prioridad inline, metadatos y barra de acciones del ticket.
 */
export const TicketConsoleHeaderCard = memo(
	({
		ticket,
		permissions,
		isClaiming,
		isResuming,
		isClosing,
		isUpdatingPriority,
		onClaim,
		onResume,
		onCloseTicket,
		onPriorityChange,
		onOpenAction,
		onOpenTicket
	}: TicketConsoleHeaderCardProps) => {
		const {
			canClaim,
			canAssign,
			canUpdate,
			canRedirect,
			canResolve,
			canClose,
			canCancel,
			canApprove,
			isTerminal,
			isResolved,
			isPendingApproval,
			isWaitingUser,
			isOpenOrInProgress,
			isSelfClaimBlocked,
			canPauseOrChecklist,
			canResumeOrReopen,
			canChangePriority
		} = permissions

		return (
			<Card>
				<CardContent className="space-y-4 p-6">
					<div className="flex flex-wrap items-center justify-between gap-3">
						<div className="flex flex-wrap items-center gap-2">
							<span className="text-foreground font-mono text-sm font-bold">
								{ticket.code}
							</span>
							{ticket.type && (
								<Badge variant="neutral" size="sm">
									{TICKET_TYPE_LABELS[ticket.type] ?? ticket.type}
								</Badge>
							)}
							<Badge variant={TICKET_STATUS_BADGE_VARIANT[ticket.status]} size="sm">
								{TICKET_STATUS_LABELS[ticket.status]}
							</Badge>
							<Badge
								variant={TICKET_PRIORITY_BADGE_VARIANT[ticket.priority]}
								size="sm"
							>
								{TICKET_PRIORITY_LABELS[ticket.priority]}
							</Badge>
							<Badge
								variant={TICKET_SLA_STATUS_BADGE_VARIANT[ticket.slaStatus]}
								size="sm"
							>
								SLA: {TICKET_SLA_STATUS_LABELS[ticket.slaStatus]}
							</Badge>
							<span className="text-muted-foreground font-mono text-[11px]">
								v{ticket.version}
							</span>
						</div>

						{(canUpdate || canChangePriority) && !isTerminal && (
							<div
								className="w-44"
								title={
									!canChangePriority
										? 'Solo coordinadores o resolutores pueden cambiar la prioridad'
										: undefined
								}
							>
								<FloatingSelect
									id="console-inline-priority"
									name="priority"
									label="Prioridad"
									value={ticket.priority}
									disabled={isUpdatingPriority || !canChangePriority}
									onChange={event =>
										onPriorityChange(event.target.value as TicketPriorityEnum)
									}
								>
									{Object.values(TicketPriorityEnum).map(p => (
										<option key={p} value={p}>
											{TICKET_PRIORITY_LABELS[p]}
										</option>
									))}
								</FloatingSelect>
							</div>
						)}
					</div>

					<div className="space-y-1">
						<h2 className="text-foreground text-xl font-bold">{ticket.title}</h2>
						<div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
							<span>
								{[ticket.area?.name, ticket.category?.name]
									.filter(Boolean)
									.join(' · ')}
							</span>
							<span>Creado: {formatDateTime(ticket.createdAt)}</span>
							{ticket.parentTicket && (
								<button
									type="button"
									onClick={() => onOpenTicket(ticket.parentTicket!.id)}
									className="text-azul dark:text-azul-300 font-semibold hover:underline"
								>
									Ticket origen: {ticket.parentTicket.code}
								</button>
							)}
						</div>
					</div>

					<div
						data-tour="ticket-actions"
						className="border-border flex flex-wrap gap-2 border-t pt-4"
					>
						{canClaim &&
							!isTerminal &&
							!isResolved &&
							!isPendingApproval &&
							!ticket.assignedToUserId && (
								<span
									title={isSelfClaimBlocked ? CLAIM_BLOCKED_TOOLTIP : undefined}
									className="inline-flex"
								>
									<Button
										type="button"
										color="blue"
										size="content"
										buttonSize="small"
										text={isClaiming ? 'Tomando...' : 'Tomar caso'}
										title={
											isSelfClaimBlocked
												? CLAIM_BLOCKED_TOOLTIP
												: 'Tomar caso'
										}
										disabled={isClaiming || isSelfClaimBlocked}
										onClick={onClaim}
										icon={<Hand className="h-3.5 w-3.5" aria-hidden />}
									/>
								</span>
							)}

						{canAssign && !isTerminal && (
							<Button
								type="button"
								color="gray"
								size="content"
								buttonSize="small"
								text="Asignar"
								onClick={() => onOpenAction('assign')}
								icon={<UserCheck className="h-3.5 w-3.5" aria-hidden />}
							/>
						)}

						{canApprove && isPendingApproval && (
							<>
								<Button
									type="button"
									color="green"
									size="content"
									buttonSize="small"
									text="Aprobar"
									onClick={() => onOpenAction('approve')}
									icon={<ShieldCheck className="h-3.5 w-3.5" aria-hidden />}
								/>
								<Button
									type="button"
									color="red"
									size="content"
									buttonSize="small"
									text="Rechazar"
									onClick={() => onOpenAction('reject')}
									icon={<XCircle className="h-3.5 w-3.5" aria-hidden />}
								/>
							</>
						)}

						{canPauseOrChecklist && isOpenOrInProgress && (
							<Button
								type="button"
								color="orange"
								size="content"
								buttonSize="small"
								text="Pausar SLA"
								onClick={() => onOpenAction('pause')}
								icon={<Pause className="h-3.5 w-3.5" aria-hidden />}
							/>
						)}

						{canResumeOrReopen && isWaitingUser && (
							<Button
								type="button"
								color="blue"
								size="content"
								buttonSize="small"
								text={isResuming ? 'Reanudando...' : 'Reanudar SLA'}
								disabled={isResuming}
								onClick={onResume}
								icon={<Play className="h-3.5 w-3.5" aria-hidden />}
							/>
						)}

						{canResolve && (isOpenOrInProgress || isWaitingUser) && (
							<Button
								type="button"
								color="green"
								size="content"
								buttonSize="small"
								text="Resolver"
								onClick={() => onOpenAction('resolve')}
								icon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden />}
							/>
						)}

						{canResumeOrReopen && isResolved && (
							<Button
								type="button"
								color="orange"
								size="content"
								buttonSize="small"
								text="Reabrir"
								onClick={() => onOpenAction('reopen')}
								icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden />}
							/>
						)}

						{canClose && isResolved && (
							<Button
								type="button"
								color="green"
								size="content"
								buttonSize="small"
								text={isClosing ? 'Cerrando...' : 'Cerrar'}
								disabled={isClosing}
								onClick={onCloseTicket}
								icon={<CheckCircle2 className="h-3.5 w-3.5" aria-hidden />}
							/>
						)}

						{canRedirect && !isTerminal && (
							<Button
								type="button"
								color="gray"
								size="content"
								buttonSize="small"
								text="Redirigir"
								onClick={() => onOpenAction('redirect')}
								icon={<ArrowRightLeft className="h-3.5 w-3.5" aria-hidden />}
							/>
						)}

						{(canRedirect || canCancel) && !isTerminal && (
							<Button
								type="button"
								color="gray"
								size="content"
								buttonSize="small"
								text="Anular y clonar"
								onClick={() => onOpenAction('cancelAndClone')}
								icon={<CopyPlus className="h-3.5 w-3.5" aria-hidden />}
							/>
						)}

						{canCancel && !isTerminal && (
							<Button
								type="button"
								color="red"
								size="content"
								buttonSize="small"
								text="Cancelar"
								onClick={() => onOpenAction('cancel')}
								icon={<XCircle className="h-3.5 w-3.5" aria-hidden />}
							/>
						)}
					</div>
				</CardContent>
			</Card>
		)
	}
)

TicketConsoleHeaderCard.displayName = 'TicketConsoleHeaderCard'
