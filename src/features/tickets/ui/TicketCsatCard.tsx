import { memo, useState } from 'react'
import { Star } from 'lucide-react'
import { TicketStatusEnum } from '@/entities/ticket/domain/ticket.enums'
import type { TicketDto } from '@/entities/ticket/domain/ticket.types'
import { useSubmitTicketCsat } from '@/entities/ticket/infra/useTicketQueries'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { cn } from '@/shared/lib/utils'

const RATING_LABELS: Record<number, string> = {
	1: 'Muy mala',
	2: 'Mala',
	3: 'Regular',
	4: 'Buena',
	5: 'Excelente'
}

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

interface TicketCsatCardProps {
	ticket: TicketDto
}

export const TicketCsatCard = memo(({ ticket }: TicketCsatCardProps) => {
	const [rating, setRating] = useState<number>(0)
	const [comment, setComment] = useState('')
	const submitCsat = useSubmitTicketCsat()

	if (ticket.csatRating !== null && ticket.csatRating !== undefined) {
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
					<div className="flex items-center gap-1" aria-label={`${ticket.csatRating} de 5 estrellas`}>
						{[1, 2, 3, 4, 5].map(star => (
							<Star
								key={star}
								className={cn(
									'h-5 w-5',
									star <= (ticket.csatRating ?? 0)
										? 'fill-amber-400 text-amber-500'
										: 'text-muted-foreground/40'
								)}
								aria-hidden="true"
							/>
						))}
						<span className="text-foreground ml-2 text-xs font-semibold">
							{RATING_LABELS[ticket.csatRating] ?? `${ticket.csatRating}/5`}
						</span>
					</div>
					{ticket.csatComment && (
						<p className="text-muted-foreground text-xs">{ticket.csatComment}</p>
					)}
				</CardContent>
			</Card>
		)
	}

	if (!isTicketCsatEligible(ticket)) {
		return null
	}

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
									<span>{RATING_LABELS[star]}</span>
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

TicketCsatCard.displayName = 'TicketCsatCard'
