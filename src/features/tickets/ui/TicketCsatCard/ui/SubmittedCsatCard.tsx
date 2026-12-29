import { memo } from 'react'
import { Star } from 'lucide-react'
import type { TicketDto } from '@/entities/ticket/domain/ticket.types'
import { cn } from '@/shared/lib/utils'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import { Card, CardContent } from '@/shared/ui/Card'
import { CSAT_RATING_LABELS } from '../utils/csatHelpers'

interface SubmittedCsatCardProps {
	ticket: TicketDto
}

/**
 * Tarjeta de solo lectura con la calificación CSAT previamente enviada por el usuario.
 */
export const SubmittedCsatCard = memo(({ ticket }: SubmittedCsatCardProps) => {
	const rating = ticket.csatRating ?? 0

	return (
		<Card>
			<CardContent className="space-y-2 p-5">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<h3 className="text-foreground text-sm font-semibold">
						Tu calificación de atención
					</h3>
					{ticket.csatSubmittedAt && (
						<span className="text-muted-foreground text-xs">
							{formatDateTime(ticket.csatSubmittedAt)}
						</span>
					)}
				</div>
				<div className="flex items-center gap-1" aria-label={`${rating} de 5 estrellas`}>
					{[1, 2, 3, 4, 5].map(star => (
						<Star
							key={star}
							className={cn(
								'h-5 w-5',
								star <= rating
									? 'fill-amber-400 text-amber-500'
									: 'text-muted-foreground/40'
							)}
							aria-hidden="true"
						/>
					))}
					<span className="text-foreground ml-2 text-xs font-semibold">
						{CSAT_RATING_LABELS[rating] ?? `${rating}/5`}
					</span>
				</div>
				{ticket.csatComment && (
					<p className="text-muted-foreground text-xs">{ticket.csatComment}</p>
				)}
			</CardContent>
		</Card>
	)
})

SubmittedCsatCard.displayName = 'SubmittedCsatCard'
