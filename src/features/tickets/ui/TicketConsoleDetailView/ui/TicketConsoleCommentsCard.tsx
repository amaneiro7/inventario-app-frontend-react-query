import { memo } from 'react'
import { Lock, MessageSquare, Send } from 'lucide-react'
import type { TicketCommentDto } from '@/entities/ticket/domain/ticket.types'
import { cn } from '@/shared/lib/utils'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { Textarea } from '@/shared/ui/Input/Textarea'

interface TicketConsoleCommentsCardProps {
	comments: TicketCommentDto[]
	isTerminal: boolean
	canCommentInternal: boolean
	commentBody: string
	isInternalComment: boolean
	isSubmitting: boolean
	onCommentBodyChange: (value: string) => void
	onInternalChange: (isInternal: boolean) => void
	onSubmit: (event: React.FormEvent) => Promise<void>
}

/**
 * Hilo de comentarios públicos y notas internas con formulario de respuesta.
 */
export const TicketConsoleCommentsCard = memo(
	({
		comments,
		isTerminal,
		canCommentInternal,
		commentBody,
		isInternalComment,
		isSubmitting,
		onCommentBodyChange,
		onInternalChange,
		onSubmit
	}: TicketConsoleCommentsCardProps) => {
		return (
			<Card data-tour="ticket-comments">
				<CardContent className="space-y-4 p-6">
					<h3 className="text-foreground flex items-center gap-1.5 text-sm font-semibold">
						<MessageSquare className="h-4 w-4" aria-hidden="true" />
						Comentarios y notas ({comments.length})
					</h3>

					{comments.length === 0 ? (
						<p className="text-muted-foreground text-xs">
							Aún no hay comentarios registrados.
						</p>
					) : (
						<ul className="space-y-3">
							{comments.map(comment => (
								<li
									key={comment.id}
									className={cn(
										'space-y-1.5 rounded-lg border p-3.5 text-xs',
										comment.isInternal
											? 'border-amber-500/40 bg-amber-500/10'
											: 'border-border bg-muted/25'
									)}
								>
									<div className="flex flex-wrap items-center justify-between gap-2">
										<div className="flex flex-wrap items-center gap-2">
											<span className="text-foreground font-semibold">
												{comment.author?.userName ?? 'Usuario'}
											</span>
											{comment.isInternal && (
												<Badge
													variant="warning-soft"
													size="sm"
													icon={
														<Lock
															className="h-3 w-3"
															aria-hidden="true"
														/>
													}
												>
													Nota interna
												</Badge>
											)}
										</div>
										<span className="text-muted-foreground text-[11px]">
											{formatDateTime(comment.createdAt)}
										</span>
									</div>
									<p className="text-foreground whitespace-pre-wrap">
										{comment.body}
									</p>
								</li>
							))}
						</ul>
					)}

					{!isTerminal && (
						<form onSubmit={onSubmit} className="space-y-2.5 pt-2">
							<Textarea
								id="console-ticket-comment"
								name="commentBody"
								label={isInternalComment ? 'Nota interna' : 'Respuesta pública'}
								rows={3}
								value={commentBody}
								onChange={event => onCommentBodyChange(event.target.value)}
								placeholder={
									isInternalComment
										? 'Solo visible para personal autorizado...'
										: 'Escribe una respuesta para el solicitante...'
								}
							/>
							<div className="flex flex-wrap items-center justify-between gap-2">
								{canCommentInternal ? (
									<label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-amber-800 dark:text-amber-300">
										<input
											type="checkbox"
											checked={isInternalComment}
											onChange={event =>
												onInternalChange(event.target.checked)
											}
											className="accent-amber-600 h-4 w-4 rounded"
										/>
										<Lock className="h-3.5 w-3.5" aria-hidden="true" />
										Nota interna (no visible para el usuario)
									</label>
								) : (
									<span />
								)}

								<Button
									type="submit"
									color={isInternalComment ? 'orange' : 'blue'}
									size="content"
									buttonSize="small"
									text={
										isSubmitting
											? 'Guardando...'
											: isInternalComment
												? 'Guardar nota interna'
												: 'Enviar respuesta'
									}
									disabled={!commentBody.trim() || isSubmitting}
									icon={
										isSubmitting ? (
											<CircleSpinningIcon width={14} />
										) : (
											<Send className="h-3.5 w-3.5" aria-hidden />
										)
									}
								/>
							</div>
						</form>
					)}
				</CardContent>
			</Card>
		)
	}
)

TicketConsoleCommentsCard.displayName = 'TicketConsoleCommentsCard'
