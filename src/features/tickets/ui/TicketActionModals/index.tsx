import { memo } from 'react'
import type { TicketDetailDto } from '@/entities/ticket/domain/ticket.types'
import { Dialog } from '@/shared/ui/Modal/Modal'
import { ACTION_TITLES, type TicketConsoleAction } from './constants/ticketActionConfig'
import { ActionFormBody } from './ui/ActionFormBody'

export type { TicketConsoleAction } from './constants/ticketActionConfig'

interface TicketActionModalsProps {
	ticket: TicketDetailDto
	activeAction: TicketConsoleAction | null
	onClose: () => void
	onCloned?: (clonedTicketId: string) => void
	onError?: (error: unknown) => void
}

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
