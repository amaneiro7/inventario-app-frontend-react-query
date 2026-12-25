import { useState } from 'react'
import { type TodoChecklistItemDto } from '@/entities/todo/domain/todo.types'
import {
	useAddTodoChecklistMutation,
	useDeleteTodoChecklistMutation,
	useUpdateTodoChecklistMutation
} from '@/entities/todo/infra/useTodoQueries'
import Button, { IconButton } from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/icon/Icon'
import { CompactInput } from '@/shared/ui/Input/CompactField'

interface TodoDetailChecklistProps {
	todoId: string
	items: TodoChecklistItemDto[]
	canUpdate: boolean
}

export function TodoDetailChecklist({ todoId, items, canUpdate }: TodoDetailChecklistProps) {
	const [newChecklistLabel, setNewChecklistLabel] = useState('')
	const addChecklistMutation = useAddTodoChecklistMutation()
	const updateChecklistMutation = useUpdateTodoChecklistMutation()
	const deleteChecklistMutation = useDeleteTodoChecklistMutation()

	const completedCount = items.filter(i => i.isCompleted).length

	const handleAddChecklist = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		const label = newChecklistLabel.trim()
		if (!label) return
		await addChecklistMutation.mutateAsync({ todoId, label })
		setNewChecklistLabel('')
	}

	return (
		<div className="border-border/70 space-y-3 rounded-xl border p-3">
			<div className="flex items-center justify-between gap-2">
				<p className="text-foreground text-xs font-semibold">
					Checklist ({completedCount}/{items.length})
				</p>
			</div>

			{items.length > 0 ? (
				<ul className="divide-border/60 divide-y">
					{items.map(item => (
						<li
							key={item.id}
							className="flex items-center justify-between gap-2 py-1.5"
						>
							<label className="flex flex-1 cursor-pointer items-center gap-2 text-xs">
								<input
									type="checkbox"
									checked={item.isCompleted}
									disabled={!canUpdate}
									onChange={event => {
										void updateChecklistMutation.mutateAsync({
											todoId,
											itemId: item.id,
											isCompleted: event.target.checked
										})
									}}
									className="accent-azul h-4 w-4 rounded"
								/>
								<span
									className={
										item.isCompleted
											? 'text-muted-foreground line-through'
											: 'text-foreground'
									}
								>
									{item.label}
								</span>
							</label>
							{canUpdate && (
								<IconButton
									label={`Eliminar ítem ${item.label}`}
									size="sm"
									color="ghost"
									onClick={() => {
										void deleteChecklistMutation.mutateAsync({
											todoId,
											itemId: item.id
										})
									}}
									className="text-rojo hover:bg-rojo/10 border-transparent"
									icon={<Icon name="trash" className="h-3.5 w-3.5" />}
								/>
							)}
						</li>
					))}
				</ul>
			) : (
				<p className="text-muted-foreground text-xs">Sin pasos en el checklist.</p>
			)}

			{canUpdate && (
				<form
					onSubmit={event => {
						void handleAddChecklist(event)
					}}
					className="flex flex-wrap items-end gap-2"
				>
					<div className="min-w-48 flex-1">
						<CompactInput
							id="todo-new-checklist-item"
							label="Nuevo paso"
							placeholder="Agregar paso al checklist..."
							value={newChecklistLabel}
							onChange={setNewChecklistLabel}
						/>
					</div>
					<Button
						type="submit"
						color="blanco"
						size="content"
						buttonSize="medium"
						className='mb-4.5'
						disabled={!newChecklistLabel.trim() || addChecklistMutation.isPending}
						text="Agregar"
					/>
				</form>
			)}
		</div>
	)
}
