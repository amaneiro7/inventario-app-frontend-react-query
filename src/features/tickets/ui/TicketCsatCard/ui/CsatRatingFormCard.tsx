import { memo, useState } from 'react'
import { Star } from 'lucide-react'
import type { TicketDto } from '@/entities/ticket/domain/ticket.types'
import { useSubmitTicketCsat } from '@/entities/ticket/infra/useTicketQueries'
import { cn } from '@/shared/lib/utils'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { CSAT_RATING_LABELS } from '../utils/csatHelpers'

interface CsatRatingFormCardProps {
	ticket: TicketDto
}

/**
 * Formulario interactivo para enviar la calificación CSAT (1 a 5 estrellas) y un comentario opcional.
 */
export const CsatRatingFormCard = memo(({ ticket }: CsatRatingFormCardProps) => {
	const [rating, setRating] = useState<number>(0)
	const [comment, setComment] = useState('')
	const submitCsat = useSubmitTicketCsat()

	const handleSubmit = async (event: React.FormEvent) => {
		event.preventDefault()
		if (rating < 1 || rating > 5) return
		try {
			await submitCsat.mutateAsync({
				id: ticket.id,
				payload: {
					rating,
					comment: comment.trim() || undefined
				}
			})
		} catch {
			// Notificado por el hook
		}
	}

	return (
		<Card className="border-amber-500/40 bg-amber-500/5">
			<CardContent className="p-5">
				<form onSubmit={handleSubmit} className="space-y-4">
					<div className="space-y-1">
						<h3 className="text-foreground text-sm font-semibold">
							¿Cómo calificarías la atención recibida?
						</h3>
						{ticket.csatExpiresAt && (
							<p className="text-muted-foreground text-xs">
								Disponible hasta {formatDateTime(ticket.csatExpiresAt)}.
							</p>
						)}
					</div>

					<fieldset className="flex flex-wrap gap-2">
						<legend className="sr-only">Calificación de 1 a 5 estrellas</legend>
						{[1, 2, 3, 4, 5].map(star => {
							const isActive = star <= rating
							const isSelected = star === rating
							return (
								<button
									key={star}
									type="button"
									aria-pressed={isSelected}
									onClick={() => setRating(star)}
									className={cn(
										'border-border flex flex-col items-center gap-1 rounded-lg border px-3 py-2 text-xs transition-colors',
										isSelected
											? 'border-amber-500 bg-amber-500/15 text-foreground font-semibold'
											: 'bg-background hover:bg-muted'
									)}
								>
									<Star
										className={cn(
											'h-5 w-5',
											isActive
												? 'fill-amber-400 text-amber-500'
												: 'text-muted-foreground/50'
										)}
										aria-hidden="true"
									/>
									<span>{CSAT_RATING_LABELS[star]}</span>
								</button>
							)
						})}
					</fieldset>

					<div className="space-y-1">
						<label
							htmlFor={`csat-comment-${ticket.id}`}
							className="text-muted-foreground block text-xs font-medium"
						>
							Comentario adicional (opcional)
						</label>
						<textarea
							id={`csat-comment-${ticket.id}`}
							rows={2}
							value={comment}
							onChange={event => setComment(event.target.value)}
							placeholder="Cuéntanos qué podemos mejorar..."
							className="border-border bg-background text-foreground placeholder:text-muted-foreground focus-visible:ring-azul w-full rounded-lg border px-3 py-2 text-xs focus-visible:ring-2 focus-visible:outline-none"
						/>
					</div>

					<div className="flex justify-end">
						<Button
							type="submit"
							color="blue"
							size="content"
							buttonSize="small"
							text={submitCsat.isPending ? 'Enviando...' : 'Enviar calificación'}
							disabled={rating < 1 || submitCsat.isPending}
							icon={
								submitCsat.isPending ? <CircleSpinningIcon width={16} /> : undefined
							}
						/>
					</div>
				</form>
			</CardContent>
		</Card>
	)
})

CsatRatingFormCard.displayName = 'CsatRatingFormCard'
