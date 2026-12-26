import { lazy, memo, Suspense, useMemo, useState } from 'react'
import { AlertTriangle, ArrowRightLeft, CopyPlus, X } from 'lucide-react'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { useKnownErrorsList } from '@/entities/knowledgeBase/infra/useKnowledgeBaseQueries'
import type { TicketDetailDto } from '@/entities/ticket/domain/ticket.types'
import {
	useTicketFullCatalog,
	useTicketPortalCatalog
} from '@/entities/ticket/infra/useTicketCatalogQueries'
import {
	useApproveTicket,
	useAssignTicket,
	useCancelAndCloneTicket,
	useCancelTicket,
	usePauseTicket,
	useRedirectTicket,
	useRejectTicket,
	useReopenTicket,
	useResolveTicket
} from '@/entities/ticket/infra/useTicketQueries'
import { PERMISSIONS } from '@/shared/config/permissions'
import Button from '@/shared/ui/Button'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { Input } from '@/shared/ui/Input/Input'
import { Textarea } from '@/shared/ui/Input/Textarea'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import { Dialog } from '@/shared/ui/Modal/Modal'

const UserCombobox = lazy(() =>
	import('@/entities/user/infra/ui/UserComboBox').then(m => ({
		default: m.UserCombobox
	}))
)
const UnidadCombobox = lazy(() =>
	import('@/entities/employee/unidad/infra/ui/UnidadComboBox').then(m => ({
		default: m.UnidadCombobox
	}))
)

export type TicketConsoleAction =
	| 'assign'
	| 'pause'
	| 'redirect'
	| 'cancelAndClone'
	| 'resolve'
	| 'reopen'
	| 'cancel'
	| 'approve'
	| 'reject'

interface TicketActionModalsProps {
	ticket: TicketDetailDto
	activeAction: TicketConsoleAction | null
	onClose: () => void
	onCloned?: (clonedTicketId: string) => void
	onError?: (error: unknown) => void
}

const ACTION_TITLES: Record<TicketConsoleAction, string> = {
	assign: 'Asignar ticket',
	pause: 'Pausar SLA (Esperando usuario)',
	redirect: 'Redirigir ticket (in-place)',
	cancelAndClone: 'Anular y clonar ticket',
	resolve: 'Resolver ticket',
	reopen: 'Reabrir ticket',
	cancel: 'Cancelar ticket',
	approve: 'Aprobar solicitud',
	reject: 'Rechazar solicitud'
}

interface ActionFormBodyProps {
	ticket: TicketDetailDto
	activeAction: TicketConsoleAction
	onClose: () => void
	onCloned?: (clonedTicketId: string) => void
	onError?: (error: unknown) => void
}

const ActionFormBody = memo(
	({ ticket, activeAction, onClose, onCloned, onError }: ActionFormBodyProps) => {
		const { hasPermission } = usePermissionCheck()
		const canReadUsers = hasPermission(PERMISSIONS.USERS.READ_LIST)
		const canReadUnidades = hasPermission(PERMISSIONS.UNIDADES.READ_LIST)
		const canReadKnownErrors = hasPermission(PERMISSIONS.KNOWN_ERRORS.READ_LIST)
		const canReadFullCatalog = hasPermission(PERMISSIONS.TICKET_CATALOG.READ_LIST)

		const needsCatalog = activeAction === 'redirect' || activeAction === 'cancelAndClone'

		const { data: fullCatalog } = useTicketFullCatalog(needsCatalog && canReadFullCatalog)
		const { data: portalCatalog } = useTicketPortalCatalog(needsCatalog && !canReadFullCatalog)
		const { data: knownErrorsData } = useKnownErrorsList(
			{ pageSize: 50 },
			activeAction === 'resolve' && canReadKnownErrors
		)

		const catalogAreas = useMemo(
			() => (canReadFullCatalog ? fullCatalog?.areas : portalCatalog?.areas) ?? [],
			[canReadFullCatalog, fullCatalog?.areas, portalCatalog?.areas]
		)

		const assignMutation = useAssignTicket()
		const pauseMutation = usePauseTicket()
		const redirectMutation = useRedirectTicket()
		const cancelAndCloneMutation = useCancelAndCloneTicket()
		const resolveMutation = useResolveTicket()
		const reopenMutation = useReopenTicket()
		const cancelMutation = useCancelTicket()
		const approveMutation = useApproveTicket()
		const rejectMutation = useRejectTicket()

		const [assignedToUserId, setAssignedToUserId] = useState(ticket.assignedToUserId ?? '')
		const [assignedUnidadId, setAssignedUnidadId] = useState(ticket.assignedUnidadId ?? '')
		const [templateId, setTemplateId] = useState('')
		const [reason, setReason] = useState('')
		const [resolutionSummary, setResolutionSummary] = useState('')
		const [knownErrorId, setKnownErrorId] = useState(ticket.knownErrorId ?? '')
		const [cloneTitle, setCloneTitle] = useState(ticket.title)
		const [cloneDescription, setCloneDescription] = useState(ticket.description)
		const [localError, setLocalError] = useState<string | null>(null)

		const isPending =
			assignMutation.isPending ||
			pauseMutation.isPending ||
			redirectMutation.isPending ||
			cancelAndCloneMutation.isPending ||
			resolveMutation.isPending ||
			reopenMutation.isPending ||
			cancelMutation.isPending ||
			approveMutation.isPending ||
			rejectMutation.isPending

		const handleSubmit = async (event: React.FormEvent) => {
			event.preventDefault()
			setLocalError(null)

			try {
				if (activeAction === 'assign') {
					await assignMutation.mutateAsync({
						id: ticket.id,
						payload: {
							assignedToUserId: assignedToUserId || null,
							assignedUnidadId: assignedUnidadId || undefined,
							version: ticket.version
						}
					})
				} else if (activeAction === 'pause') {
					await pauseMutation.mutateAsync({
						id: ticket.id,
						payload: { reason: reason.trim() || undefined, version: ticket.version }
					})
				} else if (activeAction === 'redirect') {
					if (!templateId) {
						setLocalError('Debes seleccionar la plantilla destino.')
						return
					}
					if (!reason.trim()) {
						setLocalError('Debes indicar el motivo de la redirección.')
						return
					}
					await redirectMutation.mutateAsync({
						id: ticket.id,
						payload: {
							templateId,
							reason: reason.trim(),
							assignedUnidadId: assignedUnidadId || undefined,
							version: ticket.version
						}
					})
				} else if (activeAction === 'cancelAndClone') {
					if (!templateId) {
						setLocalError('Debes seleccionar la plantilla destino.')
						return
					}
					if (!reason.trim()) {
						setLocalError('Debes indicar el motivo para anular y clonar.')
						return
					}
					const result = await cancelAndCloneMutation.mutateAsync({
						id: ticket.id,
						payload: {
							templateId,
							reason: reason.trim(),
							title: cloneTitle.trim() || undefined,
							description: cloneDescription.trim() || undefined,
							version: ticket.version
						}
					})
					onClose()
					if (result.data?.clonedTicket?.id) {
						onCloned?.(result.data.clonedTicket.id)
					}
					return
				} else if (activeAction === 'resolve') {
					if (!resolutionSummary.trim()) {
						setLocalError('Debes escribir el resumen de resolución.')
						return
					}
					await resolveMutation.mutateAsync({
						id: ticket.id,
						payload: {
							resolutionSummary: resolutionSummary.trim(),
							knownErrorId: knownErrorId || null,
							version: ticket.version
						}
					})
				} else if (activeAction === 'reopen') {
					await reopenMutation.mutateAsync({
						id: ticket.id,
						payload: { reason: reason.trim() || undefined, version: ticket.version }
					})
				} else if (activeAction === 'cancel') {
					if (!reason.trim()) {
						setLocalError('Debes indicar el motivo de cancelación.')
						return
					}
					await cancelMutation.mutateAsync({
						id: ticket.id,
						payload: { reason: reason.trim(), version: ticket.version }
					})
				} else if (activeAction === 'approve') {
					await approveMutation.mutateAsync({
						id: ticket.id,
						payload: { comment: reason.trim() || undefined, version: ticket.version }
					})
				} else if (activeAction === 'reject') {
					await rejectMutation.mutateAsync({
						id: ticket.id,
						payload: { comment: reason.trim() || undefined, version: ticket.version }
					})
				}
				onClose()
			} catch (error) {
				onError?.(error)
			}
		}

		const submitColor =
			activeAction === 'cancel' ||
			activeAction === 'reject' ||
			activeAction === 'cancelAndClone'
				? 'red'
				: activeAction === 'resolve' || activeAction === 'approve'
					? 'green'
					: activeAction === 'redirect' || activeAction === 'reopen'
						? 'orange'
						: 'blue'

		return (
			<div className="bg-card text-foreground flex max-h-[85vh] flex-col">
				<div className="border-border flex items-center justify-between gap-3 border-b px-6 py-4">
					<div>
						<h2 className="text-lg font-semibold">{ACTION_TITLES[activeAction]}</h2>
						<p className="text-muted-foreground font-mono text-xs">
							{ticket.code} · v{ticket.version}
						</p>
					</div>
					<button
						type="button"
						onClick={onClose}
						aria-label="Cerrar diálogo"
						className="text-muted-foreground hover:bg-muted hover:text-foreground rounded-md p-1.5"
					>
						<X className="h-4 w-4" aria-hidden="true" />
					</button>
				</div>

				<form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto p-6 text-sm">
					{activeAction === 'redirect' && (
						<div className="border-sky-500/35 bg-sky-500/10 flex items-start gap-2.5 rounded-lg border p-3 text-xs">
							<ArrowRightLeft
								className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400"
								aria-hidden="true"
							/>
							<p>
								<strong>Redirigir (in-place):</strong> conserva el código{' '}
								<strong>{ticket.code}</strong> y reasigna la clasificación y cola de
								atención.
							</p>
						</div>
					)}

					{activeAction === 'cancelAndClone' && (
						<div className="border-amber-500/40 bg-amber-500/10 flex items-start gap-2.5 rounded-lg border p-3 text-xs">
							<CopyPlus
								className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-300"
								aria-hidden="true"
							/>
							<p>
								<strong>Anular y clonar:</strong> cancela{' '}
								<strong>{ticket.code}</strong> y crea un nuevo ticket vinculado
								mediante <code>parentTicketId</code>.
							</p>
						</div>
					)}

					{activeAction === 'assign' && (
						<div className="space-y-4">
							{canReadUnidades && (
								<Suspense fallback={<InputFallback />}>
									<UnidadCombobox
										method="search"
										name="assignedUnidadId"
										label="Unidad asignada (opcional)"
										value={assignedUnidadId}
										handleChange={(_n, val) =>
											setAssignedUnidadId(String(val ?? ''))
										}
									/>
								</Suspense>
							)}
							{canReadUsers && (
								<div className="space-y-2">
									<Suspense fallback={<InputFallback />}>
										<UserCombobox
											name="assignedToUserId"
											label="Agente responsable"
											value={assignedToUserId}
											handleChange={(_n, val) =>
												setAssignedToUserId(String(val ?? ''))
											}
										/>
									</Suspense>
									<button
										type="button"
										onClick={() => setAssignedToUserId('')}
										className="text-azul dark:text-azul-300 text-xs font-medium hover:underline"
									>
										Dejar sin asignar (devolver a cola de unidad)
									</button>
								</div>
							)}
						</div>
					)}

					{needsCatalog && (
						<FloatingSelect
							id="action-template-id"
							name="templateId"
							label="Plantilla destino"
							required
							value={templateId}
							onChange={event => setTemplateId(event.target.value)}
						>
							<option value="">Seleccionar plantilla...</option>
							{catalogAreas.map(area =>
								(area.categories ?? []).map(cat => (
									<optgroup key={cat.id} label={`${area.name} — ${cat.name}`}>
										{(cat.templates ?? []).map(tpl => (
											<option key={tpl.id} value={tpl.id}>
												{tpl.name}
											</option>
										))}
									</optgroup>
								))
							)}
						</FloatingSelect>
					)}

					{activeAction === 'redirect' && canReadUnidades && (
						<Suspense fallback={<InputFallback />}>
							<UnidadCombobox
								method="search"
								name="redirectUnidadId"
								label="Unidad destino específica (opcional)"
								value={assignedUnidadId}
								handleChange={(_n, val) =>
									setAssignedUnidadId(String(val ?? ''))
								}
							/>
						</Suspense>
					)}

					{activeAction === 'cancelAndClone' && (
						<div className="space-y-4">
							<Input
								id="clone-title"
								name="cloneTitle"
								label="Título del nuevo ticket (opcional)"
								value={cloneTitle}
								onChange={event => setCloneTitle(event.target.value)}
							/>
							<Textarea
								id="clone-description"
								name="cloneDescription"
								label="Descripción del nuevo ticket (opcional)"
								rows={3}
								value={cloneDescription}
								onChange={event => setCloneDescription(event.target.value)}
							/>
						</div>
					)}

					{activeAction === 'resolve' && (
						<div className="space-y-4">
							<Textarea
								id="action-resolution"
								name="resolutionSummary"
								label="Resumen de resolución"
								required
								rows={4}
								value={resolutionSummary}
								placeholder="Describe cómo se solucionó la solicitud o incidente..."
								onChange={event => setResolutionSummary(event.target.value)}
							/>

							{canReadKnownErrors && (
								<FloatingSelect
									id="action-known-error"
									name="knownErrorId"
									label="Vincular error conocido (opcional)"
									value={knownErrorId}
									onChange={event => setKnownErrorId(event.target.value)}
								>
									<option value="">Ninguno</option>
									{(knownErrorsData?.data ?? []).map(ke => (
										<option key={ke.id} value={ke.id}>
											[{ke.code}] {ke.title}
										</option>
									))}
								</FloatingSelect>
							)}
						</div>
					)}

					{activeAction !== 'assign' && activeAction !== 'resolve' && (
						<Textarea
							id="action-reason"
							name="reason"
							label={
								activeAction === 'approve' || activeAction === 'reject'
									? 'Comentario (opcional)'
									: 'Motivo'
							}
							required={
								activeAction === 'redirect' ||
								activeAction === 'cancelAndClone' ||
								activeAction === 'cancel'
							}
							rows={3}
							value={reason}
							placeholder="Escribe los detalles correspondientes..."
							onChange={event => setReason(event.target.value)}
						/>
					)}

					{localError && (
						<p
							role="alert"
							className="text-destructive flex items-center gap-1.5 text-xs font-medium"
						>
							<AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
							{localError}
						</p>
					)}

					<div className="border-border flex justify-end gap-2.5 border-t pt-4">
						<Button
							type="button"
							color="gray"
							size="content"
							buttonSize="medium"
							text="Cancelar"
							disabled={isPending}
							onClick={onClose}
						/>
						<Button
							type="submit"
							color={submitColor}
							size="content"
							buttonSize="medium"
							text={isPending ? 'Procesando...' : 'Confirmar'}
							disabled={isPending}
							icon={isPending ? <CircleSpinningIcon width={16} /> : undefined}
						/>
					</div>
				</form>
			</div>
		)
	}
)

ActionFormBody.displayName = 'ActionFormBody'

export const TicketActionModals = memo(
	({ ticket, activeAction, onClose, onCloned, onError }: TicketActionModalsProps) => {
		return (
			<Dialog
				open={Boolean(activeAction)}
				onOpenChange={open => {
					if (!open) onClose()
				}}
				ariaLabel={activeAction ? ACTION_TITLES[activeAction] : 'Acción de ticket'}
				size="lg"
			>
				{activeAction && (
					<ActionFormBody
						key={`${activeAction}-${ticket.id}-${ticket.version}`}
						ticket={ticket}
						activeAction={activeAction}
						onClose={onClose}
						onCloned={onCloned}
						onError={onError}
					/>
				)}
			</Dialog>
		)
	}
)

TicketActionModals.displayName = 'TicketActionModals'
