import { TicketStatusEnum } from '@/entities/ticket/domain/ticket.enums'
import type { TicketDto } from '@/entities/ticket/domain/ticket.types'

export const CSAT_RATING_LABELS: Record<number, string> = {
	1: 'Muy mala',
	2: 'Mala',
	3: 'Regular',
	4: 'Buena',
	5: 'Excelente'
}

/**
 * Determina si un ticket es elegible para mostrar la encuesta de satisfacción CSAT.
 */
export function isTicketCsatEligible(
	ticket: Pick<TicketDto, 'status' | 'csatRating' | 'csatExpiresAt'>
): boolean {
	if (
		ticket.status !== TicketStatusEnum.RESOLVED &&
		ticket.status !== TicketStatusEnum.CLOSED
	) {
		return false
	}
	if (ticket.csatRating !== null && ticket.csatRating !== undefined) {
		return false
	}
	if (ticket.csatExpiresAt) {
		const expiresMs = new Date(ticket.csatExpiresAt).getTime()
		if (!Number.isNaN(expiresMs) && Date.now() > expiresMs) {
			return false
		}
	}
	return true
}
