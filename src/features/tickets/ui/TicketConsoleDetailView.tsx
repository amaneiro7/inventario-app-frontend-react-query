import { memo, use, useState } from 'react'
import { Link } from 'react-router-dom'
import {
	AlertTriangle,
	ArrowLeft,
	ArrowRightLeft,
	CheckCircle2,
	CheckSquare,
	CopyPlus,
	Hand,
	Lock,
	MessageSquare,
	Pause,
	Play,
	RefreshCw,
	RotateCcw,
	Send,
	ShieldCheck,
	UserCheck,
	XCircle
} from 'lucide-react'
import { AuthContext } from '@/app/providers/AuthContext'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import {
	TICKET_ACTIVITY_TYPE_LABELS,
	TICKET_APPROVAL_STATUS_LABELS,
	TICKET_PRIORITY_BADGE_VARIANT,
	TICKET_PRIORITY_LABELS,
	TICKET_SLA_STATUS_BADGE_VARIANT,
	TICKET_SLA_STATUS_LABELS,
	TICKET_STATUS_BADGE_VARIANT,
	TICKET_STATUS_LABELS,
	TICKET_TYPE_LABELS,
	TicketPriorityEnum,
	TicketStatusEnum
} from '@/entities/ticket/domain/ticket.enums'
import {
	useAddTicketComment,
	useClaimTicket,
	useCloseTicket,
	useResumeTicket,
	useTicketDetail,
	useToggleTicketChecklistItem,
	useUpdateTicket
} from '@/entities/ticket/infra/useTicketQueries'
import { PERMISSIONS } from '@/shared/config/permissions'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { Textarea } from '@/shared/ui/Input/Textarea'
import { Loading } from '@/shared/ui/Loading'
import { cn } from '@/shared/lib/utils'
import { TicketActionModals, type TicketConsoleAction } from './TicketActionModals'
import { TicketAttachmentsPanel } from './TicketAttachmentsPanel'
import { TicketCsatCard } from './TicketCsatCard'

interface TicketConsoleDetailViewProps {
	ticketId: string
	onBack: () => void
	onOpenTicket: (id: string) => void
}

function formatCustomValue(value: unknown): string {
	if (value === null || value === undefined || value === '') return '—'
	if (typeof value === 'boolean') return value ? 'Sí' : 'No'
	if (Array.isArray(value)) return value.join(', ')
	if (typeof value === 'object') return JSON.stringify(value)
	return String(value)
}

export const TicketConsoleDetailView = memo(
	({ ticketId, onBack, onOpenTicket }: TicketConsoleDetailViewProps) => {
		const {
			auth: { user }
		} = use(AuthContext)
		const { hasPermission } = usePermissionCheck()

		const { data: ticket, isLoading, isError, refetch, isFetching } = useTicketDetail(ticketId)

		const canReadOwn = hasPermission(PERMISSIONS.TICKETS.READ_OWN)
		const canClaim = hasPermission(PERMISSIONS.TICKETS.CLAIM)
		const canAssign = hasPermission(PERMISSIONS.TICKETS.ASSIGN)
		const canUpdate = hasPermission(PERMISSIONS.TICKETS.UPDATE)
		const canRedirect = hasPermission(PERMISSIONS.TICKETS.REDIRECT)
		const canResolve = hasPermission(PERMISSIONS.TICKETS.RESOLVE)
		const canClose = hasPermission(PERMISSIONS.TICKETS.CLOSE)
		const canCancel = hasPermission(PERMISSIONS.TICKETS.CANCEL)
		const canApprove = hasPermission(PERMISSIONS.TICKETS.APPROVE)
		const canCommentInternal = hasPermission(PERMISSIONS.TICKETS.COMMENT_INTERNAL)
		const isAdmin =
			Number(user?.roleId) === 1 || hasPermission(PERMISSIONS.ADMIN.CLEAR_CACHE)

		const [activeAction, setActiveAction] = useState<TicketConsoleAction | null>(null)
		const [commentBody, setCommentBody] = useState('')
		const [isInternalComment, setIsInternalComment] = useState(false)
		const [conflictAlert, setConflictAlert] = useState<string | null>(null)
		const [forbiddenClaimAlert, setForbiddenClaimAlert] = useState<string | null>(null)

		const claimMutation = useClaimTicket()
		const resumeMutation = useResumeTicket()
		const closeMutation = useCloseTicket()
		const updateMutation = useUpdateTicket()
		const addCommentMutation = useAddTicketComment()
		const toggleChecklistMutation = useToggleTicketChecklistItem()

		const handleActionError = (error: unknown, isClaim = false) => {
			if (error instanceof ConflictError) {
				setConflictAlert(
					error.message ||
						'Este ticket fue modificado por otro usuario. Recarga los datos antes de continuar.'
				)
			} else if (isClaim && error instanceof ForbiddenError) {
				setForbiddenClaimAlert(
					error.message ||
						'No puedes tomar este ticket porque pertenece a otra unidad y la plantilla no permite resolución de primer contacto (allowFirstContactResolution: false). Usa Asignar o Redirigir.'
				)
			}
		}

		if (isLoading) {
			return (
				<div className="py-12">
					<Loading />
				</div>
			)
		}

		if (isError || !ticket) {
			return (
				<Card>
					<CardContent className="space-y-4 p-6 text-center">
						<p className="text-muted-foreground text-sm">
							No se pudo cargar el detalle del ticket.
						</p>
						<Button
							type="button"
							color="gray"
							size="content"
							buttonSize="small"
							text="Volver al listado"
							onClick={onBack}
							icon={<ArrowLeft className="h-4 w-4" aria-hidden />}
						/>
					</CardContent>
				</Card>
			)
		}

		const isTerminal =
			ticket.status === TicketStatusEnum.CLOSED ||
			ticket.status === TicketStatusEnum.CANCELLED
		const isResolved = ticket.status === TicketStatusEnum.RESOLVED
		const isPendingApproval = ticket.status === TicketStatusEnum.PENDING_APPROVAL
		const isWaitingUser = ticket.status === TicketStatusEnum.WAITING_USER
		const isOpenOrInProgress =
			ticket.status === TicketStatusEnum.OPEN ||
			ticket.status === TicketStatusEnum.IN_PROGRESS
		const isSelfClaimBlocked =
			ticket.template?.allowSelfClaim === false && !canAssign && !isAdmin
		const claimBlockedTooltip = 'Este tipo de caso debe ser asignado por un coordinador'
		const isOwner = Boolean(user?.id && ticket.requesterUserId === user.id)
		const canPauseOrChecklist = canResolve || canAssign
		const canResumeOrReopen = canResolve || canAssign || (canReadOwn && isOwner)
		const canChangePriority = canAssign || canResolve

		const customEntries = Object.entries(ticket.customFields ?? {}).filter(
			([, v]) => v !== undefined && v !== null && v !== ''
		)
		const completedChecklistCount = ticket.checklist.filter(item => item.isCompleted).length

		const handleClaim = async () => {
			setForbiddenClaimAlert(null)
			setConflictAlert(null)
			try {
				await claimMutation.mutateAsync({
					id: ticket.id,
					payload: { version: ticket.version }
				})
			} catch (error) {
				handleActionError(error, true)
			}
		}

		const handleResume = async () => {
			setConflictAlert(null)
			try {
				await resumeMutation.mutateAsync({
					id: ticket.id,
					payload: { version: ticket.version }
				})
			} catch (error) {
				handleActionError(error)
			}
		}

		const handleCloseTicket = async () => {
			setConflictAlert(null)
			try {
				await closeMutation.mutateAsync({
					id: ticket.id,
					payload: { version: ticket.version }
				})
			} catch (error) {
				handleActionError(error)
			}
		}

		const handlePriorityChange = async (nextPriority: TicketPriorityEnum) => {
			if (nextPriority === ticket.priority) return
			setConflictAlert(null)
			try {
				await updateMutation.mutateAsync({
					id: ticket.id,
					payload: { priority: nextPriority, version: ticket.version }
				})
			} catch (error) {
				handleActionError(error)
			}
		}

		const handleCommentSubmit = async (event: React.FormEvent) => {
			event.preventDefault()
			if (!commentBody.trim()) return
			try {
				await addCommentMutation.mutateAsync({
					ticketId: ticket.id,
					payload: {
						body: commentBody.trim(),
						isInternal: canCommentInternal ? isInternalComment : false
					}
				})
				setCommentBody('')
				setIsInternalComment(false)
			} catch (error) {
				handleActionError(error)
			}
		}

		return (
			<div className="space-y-5">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<button
						type="button"
						onClick={onBack}
						className="text-azul dark:text-azul-300 inline-flex items-center gap-1.5 text-sm font-medium hover:underline"
					>
						<ArrowLeft className="h-4 w-4" aria-hidden="true" />
						Volver al listado
					</button>

					<button
						type="button"
						disabled={isFetching}
						onClick={() => {
							setConflictAlert(null)
							setForbiddenClaimAlert(null)
							void refetch()
						}}
						className="border-border bg-card hover:bg-muted inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors"
					>
						<RefreshCw
							className={cn('h-3.5 w-3.5', isFetching && 'animate-spin')}
							aria-hidden="true"
						/>
						Recargar
					</button>
				</div>

				{conflictAlert && (
					<div
						role="alert"
						className="border-amber-500/45 bg-amber-500/10 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 text-xs text-amber-900 dark:text-amber-200"
					>
						<div className="flex items-start gap-2.5">
							<AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
							<span>{conflictAlert}</span>
						</div>
						<Button
							type="button"
							color="orange"
							size="content"
							buttonSize="small"
							text="Recargar ticket"
							onClick={() => {
								setConflictAlert(null)
								void refetch()
							}}
						/>
					</div>
				)}

				{forbiddenClaimAlert && (
					<div
						role="alert"
						className="border-destructive/40 bg-destructive/10 text-destructive flex items-start gap-2.5 rounded-xl border p-4 text-xs"
					>
						<AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
						<span>{forbiddenClaimAlert}</span>
					</div>
				)}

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
										disabled={updateMutation.isPending || !canChangePriority}
										onChange={event =>
											void handlePriorityChange(
												event.target.value as TicketPriorityEnum
											)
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
										title={isSelfClaimBlocked ? claimBlockedTooltip : undefined}
										className="inline-flex"
									>
										<Button
											type="button"
											color="blue"
											size="content"
											buttonSize="small"
											text={claimMutation.isPending ? 'Tomando...' : 'Tomar caso'}
											title={
												isSelfClaimBlocked
													? claimBlockedTooltip
													: 'Tomar caso'
											}
											disabled={claimMutation.isPending || isSelfClaimBlocked}
											onClick={handleClaim}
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
									onClick={() => setActiveAction('assign')}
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
										onClick={() => setActiveAction('approve')}
										icon={<ShieldCheck className="h-3.5 w-3.5" aria-hidden />}
									/>
									<Button
										type="button"
										color="red"
										size="content"
										buttonSize="small"
										text="Rechazar"
										onClick={() => setActiveAction('reject')}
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
									onClick={() => setActiveAction('pause')}
									icon={<Pause className="h-3.5 w-3.5" aria-hidden />}
								/>
							)}

							{canResumeOrReopen && isWaitingUser && (
								<Button
									type="button"
									color="blue"
									size="content"
									buttonSize="small"
									text={
										resumeMutation.isPending
											? 'Reanudando...'
											: 'Reanudar SLA'
									}
									disabled={resumeMutation.isPending}
									onClick={handleResume}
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
									onClick={() => setActiveAction('resolve')}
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
									onClick={() => setActiveAction('reopen')}
									icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden />}
								/>
							)}

							{canClose && isResolved && (
								<Button
									type="button"
									color="green"
									size="content"
									buttonSize="small"
									text={closeMutation.isPending ? 'Cerrando...' : 'Cerrar'}
									disabled={closeMutation.isPending}
									onClick={handleCloseTicket}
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
									onClick={() => setActiveAction('redirect')}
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
									onClick={() => setActiveAction('cancelAndClone')}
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
									onClick={() => setActiveAction('cancel')}
									icon={<XCircle className="h-3.5 w-3.5" aria-hidden />}
								/>
							)}
						</div>
					</CardContent>
				</Card>

				<div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
					<div className="space-y-5 lg:col-span-2">
						<Card>
							<CardContent className="space-y-4 p-6">
								<div className="space-y-1.5">
									<h3 className="text-foreground text-sm font-semibold">
										Descripción
									</h3>
									<p className="text-foreground text-sm whitespace-pre-wrap">
										{ticket.description}
									</p>
								</div>

								{customEntries.length > 0 && (
									<div className="border-border space-y-2 border-t pt-4">
										<h4 className="text-muted-foreground text-xs font-semibold uppercase">
											Campos personalizados
										</h4>
										<dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
											{customEntries.map(([key, val]) => (
												<div key={key}>
													<dt className="text-muted-foreground">{key}</dt>
													<dd className="text-foreground font-medium">
														{formatCustomValue(val)}
													</dd>
												</div>
											))}
										</dl>
									</div>
								)}

								{ticket.resolutionSummary && (
									<div className="border-emerald-500/35 bg-emerald-500/10 space-y-1 rounded-lg border p-4 text-xs">
										<p className="font-semibold text-emerald-800 dark:text-emerald-300">
											Resumen de resolución
										</p>
										<p className="text-foreground whitespace-pre-wrap">
											{ticket.resolutionSummary}
										</p>
									</div>
								)}
							</CardContent>
						</Card>

						{ticket.checklist.length > 0 && (
							<Card>
								<CardContent className="space-y-3 p-6">
									<div className="flex items-center justify-between gap-2">
										<h3 className="text-foreground flex items-center gap-1.5 text-sm font-semibold">
											<CheckSquare className="h-4 w-4" aria-hidden="true" />
											Checklist operativa
										</h3>
										<Badge variant="neutral" size="sm">
											{completedChecklistCount} / {ticket.checklist.length}
										</Badge>
									</div>
									<ul className="space-y-2">
										{ticket.checklist.map(item => (
											<li key={item.id}>
												<label className="border-border hover:bg-muted/40 flex cursor-pointer items-center gap-2.5 rounded-lg border px-3 py-2 text-xs">
													<input
														type="checkbox"
														checked={item.isCompleted}
														disabled={
															!canPauseOrChecklist ||
															isTerminal ||
															toggleChecklistMutation.isPending
														}
														onChange={event =>
															toggleChecklistMutation.mutate({
																ticketId: ticket.id,
																itemId: item.id,
																payload: {
																	isCompleted:
																		event.target.checked
																}
															})
														}
														className="accent-azul h-4 w-4 rounded"
													/>
													<span
														className={cn(
															item.isCompleted &&
																'text-muted-foreground line-through'
														)}
													>
														{item.label}
													</span>
												</label>
											</li>
										))}
									</ul>
								</CardContent>
							</Card>
						)}

						<Card data-tour="ticket-comments">
							<CardContent className="space-y-4 p-6">
								<h3 className="text-foreground flex items-center gap-1.5 text-sm font-semibold">
									<MessageSquare className="h-4 w-4" aria-hidden="true" />
									Comentarios y notas ({ticket.comments.length})
								</h3>

								{ticket.comments.length === 0 ? (
									<p className="text-muted-foreground text-xs">
										Aún no hay comentarios registrados.
									</p>
								) : (
									<ul className="space-y-3">
										{ticket.comments.map(comment => (
											<li
												key={comment.id}
												className={cn(
													'space-y-1.5 rounded-lg border p-3.5 text-xs',
													comment.isInternal
														? 'border-amber-500/40 bg-amber-500/10'
														: 'border-border bg-muted/25'
												)}
											>
												<div className="flex flex-wrap items-center justify-between gap-2">
													<div className="flex flex-wrap items-center gap-2">
														<span className="text-foreground font-semibold">
															{comment.author?.userName ?? 'Usuario'}
														</span>
														{comment.isInternal && (
															<Badge variant="warning-soft" size="sm">
																<Lock
																	className="h-3 w-3"
																	aria-hidden="true"
																/>
																Nota interna
															</Badge>
														)}
													</div>
													<span className="text-muted-foreground text-[11px]">
														{formatDateTime(comment.createdAt)}
													</span>
												</div>
												<p className="text-foreground whitespace-pre-wrap">
													{comment.body}
												</p>
											</li>
										))}
									</ul>
								)}

								{!isTerminal && (
									<form
										onSubmit={handleCommentSubmit}
										className="space-y-2.5 pt-2"
									>
										<Textarea
											id="console-ticket-comment"
											name="commentBody"
											label={
												isInternalComment
													? 'Nota interna'
													: 'Respuesta pública'
											}
											rows={3}
											value={commentBody}
											onChange={event => setCommentBody(event.target.value)}
											placeholder={
												isInternalComment
													? 'Solo visible para personal autorizado...'
													: 'Escribe una respuesta para el solicitante...'
											}
										/>
										<div className="flex flex-wrap items-center justify-between gap-2">
											{canCommentInternal ? (
												<label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-amber-800 dark:text-amber-300">
													<input
														type="checkbox"
														checked={isInternalComment}
														onChange={event =>
															setIsInternalComment(
																event.target.checked
															)
														}
														className="accent-amber-600 h-4 w-4 rounded"
													/>
													<Lock
														className="h-3.5 w-3.5"
														aria-hidden="true"
													/>
													Nota interna (no visible para el usuario)
												</label>
											) : (
												<span />
											)}

											<Button
												type="submit"
												color={isInternalComment ? 'orange' : 'blue'}
												size="content"
												buttonSize="small"
												text={
													addCommentMutation.isPending
														? 'Guardando...'
														: isInternalComment
															? 'Guardar nota interna'
															: 'Enviar respuesta'
												}
												disabled={
													!commentBody.trim() ||
													addCommentMutation.isPending
												}
												icon={
													addCommentMutation.isPending ? (
														<CircleSpinningIcon width={14} />
													) : (
														<Send className="h-3.5 w-3.5" aria-hidden />
													)
												}
											/>
										</div>
									</form>
								)}
							</CardContent>
						</Card>

						{ticket.csatRating !== null && ticket.csatRating !== undefined && (
							<TicketCsatCard ticket={ticket} />
						)}
					</div>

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
											<dt className="text-muted-foreground">
												Empleado afectado
											</dt>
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
										<dt className="text-muted-foreground">
											Ubicación / Contacto
										</dt>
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
											<dt className="text-muted-foreground">
												Equipo vinculado
											</dt>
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
											<dt className="text-muted-foreground">
												Error conocido
											</dt>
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
												<dt className="text-muted-foreground">
													Vence resolución
												</dt>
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
									<h3 className="text-foreground text-sm font-semibold">
										Aprobaciones
									</h3>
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
				</div>

				<TicketActionModals
					ticket={ticket}
					activeAction={activeAction}
					onClose={() => setActiveAction(null)}
					onCloned={clonedId => onOpenTicket(clonedId)}
					onError={error => handleActionError(error)}
				/>
			</div>
		)
	}
)

TicketConsoleDetailView.displayName = 'TicketConsoleDetailView'
