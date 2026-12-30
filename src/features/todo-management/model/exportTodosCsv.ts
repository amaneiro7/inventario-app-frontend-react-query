import {
	TODO_PRIORITY_LABELS,
	TODO_STATUS_LABELS,
	TODO_VISIBILITY_LABELS,
	resolveTodoUserLabel,
	type TodoDto
} from '@/entities/todo/domain/todo.types'
import { type CsvColumn, downloadRowsAsCsv } from '@/shared/lib/utils/exportToCsv'
import { formatDateTime } from '@/shared/lib/utils/formatDate'

export const TODO_CSV_COLUMNS: CsvColumn<TodoDto>[] = [
	{ header: 'Título', getValue: row => row.title },
	{ header: 'Estado', getValue: row => TODO_STATUS_LABELS[row.status] ?? row.status },
	{
		header: 'Visibilidad',
		getValue: row => TODO_VISIBILITY_LABELS[row.visibility] ?? row.visibility
	},
	{ header: 'Prioridad', getValue: row => TODO_PRIORITY_LABELS[row.priority] ?? row.priority },
	{
		header: 'Responsable',
		getValue: row => resolveTodoUserLabel(row.assignedUser ?? null, row.assignedTo)
	},
	{ header: 'Fecha límite', getValue: row => (row.dueDate ? formatDateTime(row.dueDate) : '') },
	{ header: 'Descripción', getValue: row => row.description ?? '' }
]

/**
 * Descarga las tareas visibles actualmente en un archivo CSV UTF-8 BOM.
 */
export function exportTodosCsv(todos: readonly TodoDto[]): void {
	downloadRowsAsCsv({
		rows: todos,
		columns: TODO_CSV_COLUMNS,
		filenamePrefix: 'tareas'
	})
}
