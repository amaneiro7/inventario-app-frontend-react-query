import { memo, useState } from 'react'
import {
	ArrowLeft,
	CheckCircle2,
	Clock,
	MessageSquare,
	Play,
	RotateCcw,
	Send,
	XCircle
} from 'lucide-react'
import {
	TICKET_ACTIVITY_TYPE_LABELS,
	TICKET_PRIORITY_BADGE_VARIANT,
	TICKET_PRIORITY_LABELS,
	TICKET_STATUS_BADGE_VARIANT,
	TICKET_STATUS_LABELS,
	TicketStatusEnum
} from '@/entities/ticket/domain/ticket.enums'
import {
	useAddTicketComment,
	useCancelTicket,
	useCloseTicket,
	useReopenTicket,
	useResumeTicket,
	useTicketDetail
} from '@/entities/ticket/infra/useTicketQueries'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { Loading } from '@/shared/ui/Loading'
import { TicketAttachmentsPanel } from './TicketAttachmentsPanel'
import { TicketCsatCard } from './TicketCsatCard'

interface TicketPortalDetailViewProps {
	ticketId: string
	onBack: () => void
}

function formatCustomFieldValue(value: unknown): string {
	if (value === null || value === undefined || value === '') return '—'
	if (typeof value === 'boolean') return value ? 'Sí' : 'No'
	if (Array.isArray(value)) return value.join(', ')
	if (typeof value === 'object') return JSON.stringify(value)
	return String(value)
}

export const TicketPortalDetailView = memo(({ ticketId, onBack }: TicketPortalDetailViewProps) => {
	const { data: ticket, isLoading, isError } = useTicketDetail(ticketId)

	const [commentBody, setCommentBody] = useState('')
	const [showReopenForm, setShowReopenForm] = useState(false)
	const [reopenReason, setReopenReason] = useState('')
	const [showCancelForm, setShowCancelForm] = useState(false)
	const [cancelReason, setCancelReason] = useState('')

	const addComment = useAddTicketComment()
	const closeTicket = useCloseTicket()
	const reopenTicket = useReopenTicket()
	const resumeTicket = useResumeTicket()
	const cancelTicket = useCancelTicket()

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
						No se pudo cargar el detalle de la solicitud.
					</p>
					<Button
						type="button"
						color="gray"
						size="content"
						buttonSize="small"
						text="Volver a mis solicitudes"
						onClick={onBack}
						icon={<ArrowLeft className="h-4 w-4" aria-hidden />}
					/>
				</CardContent>
			</Card>
		)
	}

	const isClosedOrCancelled =
		ticket.status === TicketStatusEnum.CLOSED || ticket.status === TicketStatusEnum.CANCELLED
	const publicComments = ticket.comments.filter(comment => !comment.isInternal)
	const customFieldEntries = Object.entries(ticket.customFields ?? {}).filter(
		([, val]) => val !== undefined && val !== null && val !== ''
	)

	const handleCommentSubmit = async (event: React.FormEvent) => {
		event.preventDefault()
		if (!commentBody.trim()) return
		try {
			await addComment.mutateAsync({
				ticketId: ticket.id,
				payload: { body: commentBody.trim(), isInternal: false }
			})
			setCommentBody('')
		} catch {
			// Notificado por el hook
		}
	}

	const handleConfirmClose = async () => {
		try {
			await closeTicket.mutateAsync({
				id: ticket.id,
				payload: { version: ticket.version }
			})
		} catch {
			// Notificado por el hook
		}
	}

	const handleReopenSubmit = async (event: React.FormEvent) => {
		event.preventDefault()
		try {
			await reopenTicket.mutateAsync({
				id: ticket.id,
				payload: { reason: reopenReason.trim() || undefined, version: ticket.version }
			})
			setReopenReason('')
			setShowReopenForm(false)
		} catch {
			// Notificado por el hook
		}
	}

	const handleResume = async () => {
		try {
			await resumeTicket.mutateAsync({
				id: ticket.id,
				payload: { version: ticket.version }
			})
		} catch {
			// Notificado por el hook
		}
	}

	const handleCancelSubmit = async (event: React.FormEvent) => {
		event.preventDefault()
		if (!cancelReason.trim()) return
		try {
			await cancelTicket.mutateAsync({
				id: ticket.id,
				payload: { reason: cancelReason.trim(), version: ticket.version }
			})
			setCancelReason('')
			setShowCancelForm(false)
		} catch {
			// Notificado por el hook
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
					Volver a mis solicitudes
				</button>

				{(ticket.status === TicketStatusEnum.OPEN ||
					ticket.status === TicketStatusEnum.PENDING_APPROVAL) && (
					<button
						type="button"
						onClick={() => setShowCancelForm(prev => !prev)}
						className="text-destructive inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
					>
						<XCircle className="h-3.5 w-3.5" aria-hidden="true" />
						Cancelar solicitud
					</button>
				)}
			</div>

			{showCancelForm && (
				<Card className="border-destructive/40 bg-destructive/5">
					<CardContent className="p-4">
						<form onSubmit={handleCancelSubmit} className="space-y-3">
							<label
								htmlFor="portal-cancel-reason"
								className="text-foreground block text-xs font-semibold"
							>
								Motivo de cancelación <span className="text-destructive">*</span>
							</label>
							<textarea
								id="portal-cancel-reason"
								rows={2}
								required
								value={cancelReason}
								onChange={event => setCancelReason(event.target.value)}
								placeholder="Indica por qué deseas cancelar esta solicitud..."
								className="border-border bg-background text-foreground w-full rounded-lg border px-3 py-2 text-xs"
							/>
							<div className="flex justify-end gap-2">
								<Button
									type="button"
									color="gray"
									size="content"
									buttonSize="small"
									text="Volver"
									onClick={() => setShowCancelForm(false)}
								/>
								<Button
									type="submit"
									color="red"
									size="content"
									buttonSize="small"
									text={
										cancelTicket.isPending
											? 'Cancelando...'
											: 'Confirmar cancelación'
									}
									disabled={!cancelReason.trim() || cancelTicket.isPending}
								/>
							</div>
						</form>
					</CardContent>
				</Card>
			)}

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

			{ticket.status === TicketStatusEnum.RESOLVED && (
				<Card className="border-emerald-500/40 bg-emerald-500/5">
					<CardContent className="space-y-4 p-5">
						<div className="flex items-start gap-3">
							<CheckCircle2
								className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400"
								aria-hidden="true"
							/>
							<div className="space-y-1">
								<h3 className="text-foreground text-sm font-semibold">
									Tu solicitud fue marcada como resuelta
								</h3>
								{ticket.resolutionSummary && (
									<p className="text-foreground text-xs whitespace-pre-wrap">
										{ticket.resolutionSummary}
									</p>
								)}
								{ticket.autoCloseAt && (
									<p className="text-muted-foreground text-xs">
										Si no hay novedades, se cerrará automáticamente el{' '}
										<strong>{formatDateTime(ticket.autoCloseAt)}</strong>.
									</p>
								)}
							</div>
						</div>

						{!showReopenForm ? (
							<div className="flex flex-wrap gap-2.5">
								<Button
									type="button"
									color="green"
									size="content"
									buttonSize="small"
									text={
										closeTicket.isPending
											? 'Cerrando...'
											: 'Confirmar cierre'
									}
									disabled={closeTicket.isPending}
									onClick={handleConfirmClose}
									icon={<CheckCircle2 className="h-4 w-4" aria-hidden />}
								/>
								<Button
									type="button"
									color="gray"
									size="content"
									buttonSize="small"
									text="Reabrir solicitud"
									disabled={reopenTicket.isPending}
									onClick={() => setShowReopenForm(true)}
									icon={<RotateCcw className="h-4 w-4" aria-hidden />}
								/>
							</div>
						) : (
							<form onSubmit={handleReopenSubmit} className="space-y-2.5">
								<textarea
									rows={2}
									value={reopenReason}
									onChange={event => setReopenReason(event.target.value)}
									placeholder="Cuéntanos por qué necesitas reabrir la solicitud..."
									className="border-border bg-background text-foreground w-full rounded-lg border px-3 py-2 text-xs"
								/>
								<div className="flex justify-end gap-2">
									<Button
										type="button"
										color="gray"
										size="content"
										buttonSize="small"
										text="Cancelar"
										onClick={() => setShowReopenForm(false)}
									/>
									<Button
										type="submit"
										color="orange"
										size="content"
										buttonSize="small"
										text={
											reopenTicket.isPending
												? 'Reabriendo...'
												: 'Confirmar reapertura'
										}
										disabled={reopenTicket.isPending}
									/>
								</div>
							</form>
						)}
					</CardContent>
				</Card>
			)}

			{ticket.status === TicketStatusEnum.WAITING_USER && (
				<Card className="border-amber-500/40 bg-amber-500/5">
					<CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
						<div className="flex items-start gap-2.5">
							<Clock
								className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400"
								aria-hidden="true"
							/>
							<div className="space-y-0.5">
								<p className="text-foreground text-sm font-semibold">
									El equipo de soporte está esperando tu respuesta
								</p>
								<p className="text-muted-foreground text-xs">
									Agrega un comentario o adjunto y reanuda la atención cuando
									estés listo.
								</p>
							</div>
						</div>
						<Button
							type="button"
							color="blue"
							size="content"
							buttonSize="small"
							text={resumeTicket.isPending ? 'Reanudando...' : 'Reanudar atención'}
							disabled={resumeTicket.isPending}
							onClick={handleResume}
							icon={<Play className="h-3.5 w-3.5" aria-hidden />}
						/>
					</CardContent>
				</Card>
			)}

			<TicketCsatCard ticket={ticket} />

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

							{customFieldEntries.length > 0 && (
								<div className="border-border space-y-2 border-t pt-4">
									<h4 className="text-muted-foreground text-xs font-semibold uppercase">
										Datos adicionales
									</h4>
									<dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
										{customFieldEntries.map(([key, val]) => (
											<div key={key}>
												<dt className="text-muted-foreground">{key}</dt>
												<dd className="text-foreground font-medium">
													{formatCustomFieldValue(val)}
												</dd>
											</div>
										))}
									</dl>
								</div>
							)}
						</CardContent>
					</Card>

					<Card>
						<CardContent className="space-y-4 p-6">
							<h3 className="text-foreground flex items-center gap-1.5 text-sm font-semibold">
								<MessageSquare className="h-4 w-4" aria-hidden="true" />
								Conversación ({publicComments.length})
							</h3>

							{publicComments.length === 0 ? (
								<p className="text-muted-foreground text-xs">
									Aún no hay comentarios en esta solicitud.
								</p>
							) : (
								<ul className="space-y-3">
									{publicComments.map(comment => (
										<li
											key={comment.id}
											className="border-border bg-muted/25 space-y-1.5 rounded-lg border p-3.5 text-xs"
										>
											<div className="flex flex-wrap items-center justify-between gap-2">
												<span className="text-foreground font-semibold">
													{comment.author?.userName ?? 'Usuario'}
												</span>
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

							{!isClosedOrCancelled && (
								<form onSubmit={handleCommentSubmit} className="space-y-2.5 pt-2">
									<textarea
										rows={3}
										value={commentBody}
										onChange={event => setCommentBody(event.target.value)}
										placeholder="Escribe una respuesta o actualización para soporte..."
										className="border-border bg-background text-foreground placeholder:text-muted-foreground focus-visible:ring-azul w-full rounded-lg border px-3 py-2 text-xs focus-visible:ring-2 focus-visible:outline-none"
									/>
									<div className="flex justify-end">
										<Button
											type="submit"
											color="blue"
											size="content"
											buttonSize="small"
											text={
												addComment.isPending
													? 'Enviando...'
													: 'Enviar comentario'
											}
											disabled={!commentBody.trim() || addComment.isPending}
											icon={
												addComment.isPending ? (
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
				</div>

				<div className="space-y-5">
					<Card>
						<CardContent className="p-5">
							<TicketAttachmentsPanel
								ticketId={ticket.id}
								attachments={ticket.attachments}
								canUpload={!isClosedOrCancelled}
							/>
						</CardContent>
					</Card>

					<Card>
						<CardContent className="space-y-3 p-5">
							<h3 className="text-foreground text-sm font-semibold">
								Historial reciente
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
												{formatDateTime(activity.createdAt)}
											</p>
										</li>
									))}
								</ol>
							)}
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	)
})

TicketPortalDetailView.displayName = 'TicketPortalDetailView'
