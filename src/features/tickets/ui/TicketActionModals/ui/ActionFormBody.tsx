import { memo } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import type { TicketDetailDto } from '@/entities/ticket/domain/ticket.types'
import Button from '@/shared/ui/Button'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { ACTION_TITLES, type TicketConsoleAction } from '../constants/ticketActionConfig'
import { useTicketActionForm } from '../model/useTicketActionForm'
import { ActionFormFields } from './ActionFormFields'

interface ActionFormBodyProps {
	ticket: TicketDetailDto
	activeAction: TicketConsoleAction
	onClose: () => void
	onCloned?: (clonedTicketId: string) => void
	onError?: (error: unknown) => void
}

/**
 * Contenido del diálogo modal para ejecutar acciones de estado y asignación sobre un ticket.
 */
export const ActionFormBody = memo(
	({ ticket, activeAction, onClose, onCloned, onError }: ActionFormBodyProps) => {
		const {
			canReadUsers,
			canReadUnidades,
			canReadKnownErrors,
			needsCatalog,
			catalogAreas,
			knownErrors,
			assignedToUserId,
			setAssignedToUserId,
			assignedUnidadId,
			setAssignedUnidadId,
			templateId,
			setTemplateId,
			reason,
			setReason,
			resolutionSummary,
			setResolutionSummary,
			knownErrorId,
			setKnownErrorId,
			cloneTitle,
			setCloneTitle,
			cloneDescription,
			setCloneDescription,
			localError,
			isPending,
			submitColor,
			handleSubmit
		} = useTicketActionForm({
			ticket,
			activeAction,
			onClose,
			onCloned,
			onError
		})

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
					<ActionFormFields
						activeAction={activeAction}
						ticketCode={ticket.code}
						needsCatalog={needsCatalog}
						canReadUsers={canReadUsers}
						canReadUnidades={canReadUnidades}
						canReadKnownErrors={canReadKnownErrors}
						catalogAreas={catalogAreas}
						knownErrors={knownErrors}
						assignedToUserId={assignedToUserId}
						onAssignedToUserChange={setAssignedToUserId}
						assignedUnidadId={assignedUnidadId}
						onAssignedUnidadChange={setAssignedUnidadId}
						templateId={templateId}
						onTemplateChange={setTemplateId}
						reason={reason}
						onReasonChange={setReason}
						resolutionSummary={resolutionSummary}
						onResolutionSummaryChange={setResolutionSummary}
						knownErrorId={knownErrorId}
						onKnownErrorChange={setKnownErrorId}
						cloneTitle={cloneTitle}
						onCloneTitleChange={setCloneTitle}
						cloneDescription={cloneDescription}
						onCloneDescriptionChange={setCloneDescription}
					/>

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
