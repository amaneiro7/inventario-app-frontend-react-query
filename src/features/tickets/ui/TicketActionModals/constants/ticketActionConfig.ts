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

export const ACTION_TITLES: Record<TicketConsoleAction, string> = {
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

/**
 * Devuelve el color semántico del botón de confirmación según la acción del ticket.
 */
export const getActionSubmitColor = (
	activeAction: TicketConsoleAction
): 'red' | 'green' | 'orange' | 'blue' => {
	if (
		activeAction === 'cancel' ||
		activeAction === 'reject' ||
		activeAction === 'cancelAndClone'
	) {
		return 'red'
	}
	if (activeAction === 'resolve' || activeAction === 'approve') {
		return 'green'
	}
	if (activeAction === 'redirect' || activeAction === 'reopen') {
		return 'orange'
	}
	return 'blue'
}
