import { CheckCircle2, Clock, Play, RotateCcw } from 'lucide-react'
import { TicketStatusEnum } from '@/entities/ticket/domain/ticket.enums'
import type { TicketDetailDto } from '@/entities/ticket/domain/ticket.types'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'

interface PortalDetailStatusBannersProps {
	ticket: TicketDetailDto
	showCancelForm: boolean
	cancelReason: string
	onCancelReasonChange: (value: string) => void
	onCloseCancelForm: () => void
	onCancelSubmit: (event: React.FormEvent) => void
	isCancelling: boolean
	showReopenForm: boolean
	onOpenReopenForm: () => void
	onCloseReopenForm: () => void
	reopenReason: string
	onReopenReasonChange: (value: string) => void
	onConfirmClose: () => void
	isClosing: boolean
	onReopenSubmit: (event: React.FormEvent) => void
	isReopening: boolean
	onResume: () => void
	isResuming: boolean
}

/**
 * Banners interactivos según el estado del ticket (cancelación, resuelto o esperando respuesta).
 */
export const PortalDetailStatusBanners = ({
	ticket,
	showCancelForm,
	cancelReason,
	onCancelReasonChange,
	onCloseCancelForm,
	onCancelSubmit,
	isCancelling,
	showReopenForm,
	onOpenReopenForm,
	onCloseReopenForm,
	reopenReason,
	onReopenReasonChange,
	onConfirmClose,
	isClosing,
	onReopenSubmit,
	isReopening,
	onResume,
	isResuming
}: PortalDetailStatusBannersProps) => {
	return (
		<>
			{showCancelForm && (
				<Card className="border-destructive/40 bg-destructive/5">
					<CardContent className="p-4">
						<form onSubmit={onCancelSubmit} className="space-y-3">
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
								onChange={event => onCancelReasonChange(event.target.value)}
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
									onClick={onCloseCancelForm}
								/>
								<Button
									type="submit"
									color="red"
									size="content"
									buttonSize="small"
									text={isCancelling ? 'Cancelando...' : 'Confirmar cancelación'}
									disabled={!cancelReason.trim() || isCancelling}
								/>
							</div>
						</form>
					</CardContent>
				</Card>
			)}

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
									text={isClosing ? 'Cerrando...' : 'Confirmar cierre'}
									disabled={isClosing}
									onClick={onConfirmClose}
									icon={<CheckCircle2 className="h-4 w-4" aria-hidden />}
								/>
								<Button
									type="button"
									color="gray"
									size="content"
									buttonSize="small"
									text="Reabrir solicitud"
									disabled={isReopening}
									onClick={onOpenReopenForm}
									icon={<RotateCcw className="h-4 w-4" aria-hidden />}
								/>
							</div>
						) : (
							<form onSubmit={onReopenSubmit} className="space-y-2.5">
								<textarea
									rows={2}
									value={reopenReason}
									onChange={event => onReopenReasonChange(event.target.value)}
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
										onClick={onCloseReopenForm}
									/>
									<Button
										type="submit"
										color="orange"
										size="content"
										buttonSize="small"
										text={isReopening ? 'Reabriendo...' : 'Confirmar reapertura'}
										disabled={isReopening}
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
							text={isResuming ? 'Reanudando...' : 'Reanudar atención'}
							disabled={isResuming}
							onClick={onResume}
							icon={<Play className="h-3.5 w-3.5" aria-hidden />}
						/>
					</CardContent>
				</Card>
			)}
		</>
	)
}
