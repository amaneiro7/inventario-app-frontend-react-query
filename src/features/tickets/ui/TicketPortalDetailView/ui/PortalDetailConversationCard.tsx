import { MessageSquare, Send } from 'lucide-react'
import type { TicketCommentDto } from '@/entities/ticket/domain/ticket.types'
import { formatDateTime } from '@/shared/lib/utils/formatDate'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { formatCustomFieldValue } from '../utils/formatCustomFieldValue'

interface PortalDetailConversationCardProps {
	description: string
	customFieldEntries: Array<[string, unknown]>
	publicComments: TicketCommentDto[]
	isClosedOrCancelled: boolean
	commentBody: string
	onCommentBodyChange: (value: string) => void
	onCommentSubmit: (event: React.FormEvent) => void
	isAddingComment: boolean
}

/**
 * Tarjetas de descripción, datos adicionales y conversación pública del ticket.
 */
export const PortalDetailConversationCard = ({
	description,
	customFieldEntries,
	publicComments,
	isClosedOrCancelled,
	commentBody,
	onCommentBodyChange,
	onCommentSubmit,
	isAddingComment
}: PortalDetailConversationCardProps) => {
	return (
		<div className="space-y-5 lg:col-span-2">
			<Card>
				<CardContent className="space-y-4 p-6">
					<div className="space-y-1.5">
						<h3 className="text-foreground text-sm font-semibold">Descripción</h3>
						<p className="text-foreground text-sm whitespace-pre-wrap">{description}</p>
					</div>

					{customFieldEntries.length > 0 && (
						<div className="border-border space-y-2 border-t pt-4">
							<h4 className="text-muted-foreground text-xs font-semibold uppercase">
								Datos adicionales
							</h4>
							<dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
								{customFieldEntries.map(([key, val]) => (
									<div key={key}>
										<dt className="text-muted-foreground">{key}</dt>
										<dd className="text-foreground font-medium">
											{formatCustomFieldValue(val)}
										</dd>
									</div>
								))}
							</dl>
						</div>
					)}
				</CardContent>
			</Card>

			<Card>
				<CardContent className="space-y-4 p-6">
					<h3 className="text-foreground flex items-center gap-1.5 text-sm font-semibold">
						<MessageSquare className="h-4 w-4" aria-hidden="true" />
						Conversación ({publicComments.length})
					</h3>

					{publicComments.length === 0 ? (
						<p className="text-muted-foreground text-xs">
							Aún no hay comentarios en esta solicitud.
						</p>
					) : (
						<ul className="space-y-3">
							{publicComments.map(comment => (
								<li
									key={comment.id}
									className="border-border bg-muted/25 space-y-1.5 rounded-lg border p-3.5 text-xs"
								>
									<div className="flex flex-wrap items-center justify-between gap-2">
										<span className="text-foreground font-semibold">
											{comment.author?.userName ?? 'Usuario'}
										</span>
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

					{!isClosedOrCancelled && (
						<form onSubmit={onCommentSubmit} className="space-y-2.5 pt-2">
							<textarea
								rows={3}
								value={commentBody}
								onChange={event => onCommentBodyChange(event.target.value)}
								placeholder="Escribe una respuesta o actualización para soporte..."
								className="border-border bg-background text-foreground placeholder:text-muted-foreground focus-visible:ring-azul w-full rounded-lg border px-3 py-2 text-xs focus-visible:ring-2 focus-visible:outline-none"
							/>
							<div className="flex justify-end">
								<Button
									type="submit"
									color="blue"
									size="content"
									buttonSize="small"
									text={isAddingComment ? 'Enviando...' : 'Enviar comentario'}
									disabled={!commentBody.trim() || isAddingComment}
									icon={
										isAddingComment ? (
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
		</div>
	)
}
