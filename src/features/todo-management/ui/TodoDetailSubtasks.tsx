import {
	TODO_STATUS_BADGE_VARIANT,
	TODO_STATUS_LABELS,
	type TodoDto
} from '@/entities/todo/domain/todo.types'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/icon/Icon'

interface TodoDetailSubtasksProps {
	todo: TodoDto
	canCreateSubtask: boolean
	onCreateSubtask: (todo: TodoDto) => void
}

export function TodoDetailSubtasks({
	todo,
	canCreateSubtask,
	onCreateSubtask
}: TodoDetailSubtasksProps) {
	const subtasks = todo.subtasks ?? []

	return (
		<div className="border-border/70 space-y-2 rounded-xl border p-3">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<p className="text-foreground text-xs font-semibold">
					Subtareas ({subtasks.length})
				</p>
				{canCreateSubtask && (
					<Button
						type="button"
						color="blanco"
						size="content"
						buttonSize="small"
						text="Agregar subtarea"
						icon={<Icon name="plusCircle" aria-hidden="true" className="h-3.5 w-3.5" />}
						onClick={() => onCreateSubtask(todo)}
					/>
				)}
			</div>
			{subtasks.length > 0 ? (
				<ul className="divide-border/60 divide-y">
					{subtasks.map(sub => (
						<li
							key={sub.id}
							className="flex items-center justify-between gap-2 py-1.5 text-xs"
						>
							<span className="font-medium">{sub.title}</span>
							<Badge
								variant={TODO_STATUS_BADGE_VARIANT[sub.status] ?? 'neutral'}
								size="sm"
							>
								{TODO_STATUS_LABELS[sub.status] ?? sub.status}
							</Badge>
						</li>
					))}
				</ul>
			) : (
				<p className="text-muted-foreground text-xs">Sin subtareas vinculadas.</p>
			)}
		</div>
	)
}
