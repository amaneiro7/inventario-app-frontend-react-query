export const TICKET_CSAT_MIN = 1
export const TICKET_CSAT_MAX = 5

export function validateTicketCsatRating(rating: number): string | null {
	if (!Number.isInteger(rating) || rating < TICKET_CSAT_MIN || rating > TICKET_CSAT_MAX) {
		return `La calificación CSAT debe ser un número entero entre ${TICKET_CSAT_MIN} y ${TICKET_CSAT_MAX}.`
	}
	return null
}

export function assertValidTicketCsatRating(rating: number): void {
	const error = validateTicketCsatRating(rating)
	if (error) {
		throw new Error(error)
	}
}
