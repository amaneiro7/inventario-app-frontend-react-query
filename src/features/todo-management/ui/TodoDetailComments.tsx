import { useState } from 'react'
import { formatIsoDate } from '@/entities/software/domain/software.types'
import { resolveTodoUserLabel, type TodoCommentDto } from '@/entities/todo/domain/todo.types'
import { useAddTodoCommentMutation } from '@/entities/todo/infra/useTodoQueries'
import Button from '@/shared/ui/Button'
import { CompactTextarea } from '@/shared/ui/Input/CompactField'

interface TodoDetailCommentsProps {
	todoId: string
	comments: TodoCommentDto[]
}

export function TodoDetailComments({ todoId, comments }: TodoDetailCommentsProps) {
	const [newCommentBody, setNewCommentBody] = useState('')
	const addCommentMutation = useAddTodoCommentMutation()

	const handleAddComment = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		const body = newCommentBody.trim()
		if (!body) return
		await addCommentMutation.mutateAsync({ todoId, body })
		setNewCommentBody('')
	}

	return (
		<div className="border-border/70 space-y-3 rounded-xl border p-3">
			<p className="text-foreground text-xs font-semibold">
				Comentarios ({comments.length})
			</p>
			{comments.length > 0 ? (
				<ul className="space-y-2">
					{comments.map(comment => (
						<li key={comment.id} className="bg-muted/30 rounded-lg border p-2.5 text-xs">
							<div className="text-muted-foreground mb-1 flex items-center justify-between gap-2 text-[11px]">
								<span className="text-foreground font-semibold">
									{resolveTodoUserLabel(
										comment.author ?? comment.user,
										comment.userId
									)}
								</span>
								<span>{formatIsoDate(comment.createdAt)}</span>
							</div>
							<p className="text-foreground whitespace-pre-wrap">{comment.body}</p>
						</li>
					))}
				</ul>
			) : (
				<p className="text-muted-foreground text-xs">Sin comentarios aún.</p>
			)}

			<form
				onSubmit={event => {
					void handleAddComment(event)
				}}
				className="space-y-2"
			>
				<CompactTextarea
					id="todo-new-comment"
					label="Agregar comentario"
					rows={2}
					placeholder="Escribe una actualización o nota de progreso..."
					value={newCommentBody}
					onChange={setNewCommentBody}
				/>
				<div className="flex justify-end">
					<Button
						type="submit"
						color="primary"
						size="content"
						buttonSize="small"
						disabled={!newCommentBody.trim() || addCommentMutation.isPending}
						text={addCommentMutation.isPending ? 'Publicando...' : 'Comentar'}
					/>
				</div>
			</form>
		</div>
	)
}
