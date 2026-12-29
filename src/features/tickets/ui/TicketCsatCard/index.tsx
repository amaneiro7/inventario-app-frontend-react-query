import { memo } from 'react'
import type { TicketDto } from '@/entities/ticket/domain/ticket.types'
import { CsatRatingFormCard } from './ui/CsatRatingFormCard'
import { SubmittedCsatCard } from './ui/SubmittedCsatCard'
import { isTicketCsatEligible } from './utils/csatHelpers'

export { isTicketCsatEligible } from './utils/csatHelpers'

interface TicketCsatCardProps {
	ticket: TicketDto
}

export const TicketCsatCard = memo(({ ticket }: TicketCsatCardProps) => {
	if (ticket.csatRating !== null && ticket.csatRating !== undefined) {
		return <SubmittedCsatCard ticket={ticket} />
	}

	if (!isTicketCsatEligible(ticket)) {
		return null
	}

	return <CsatRatingFormCard ticket={ticket} />
})

TicketCsatCard.displayName = 'TicketCsatCard'
