import {
	parseChecklistLines,
	type CreateTodoPayload,
	type TodoFormValues,
	type TodoPriority,
	type TodoStatus,
	type TodoVisibility,
	type UpdateTodoPayload
} from '../todo.types'
import { TodoTitle } from '../value-object/TodoTitle'

export function validateTodoVisibilityRules(params: {
	visibility?: TodoVisibility
	unidadId?: string | null
	assignedTo?: string | null
}): string | null {
	if (params.visibility === 'equipo' && !params.unidadId) {
		return 'Las tareas de equipo requieren seleccionar una unidad.'
	}
	if (params.visibility === 'asignada' && !params.assignedTo) {
		return 'Las tareas asignadas requieren seleccionar un usuario responsable.'
	}
	return null
}

export class Todo {
	constructor(
		private readonly title: TodoTitle,
		private readonly description: string | null,
		private readonly parentId: string | null,
		private readonly status: TodoStatus,
		private readonly visibility: TodoVisibility,
		private readonly priority: TodoPriority,
		private readonly dueDate: string | null,
		private readonly unidadId: string | null,
		private readonly assignedTo: string | null,
		private readonly deviceId: string | null,
		private readonly locationId: string | null,
		private readonly employeeId: string | null,
		private readonly checklistItems: string[],
		private readonly version: number
	) {}

	static create(values: TodoFormValues): Todo {
		const title = new TodoTitle(values.title)
		const visibilityError = validateTodoVisibilityRules({
			visibility: values.visibility,
			unidadId: values.unidadId,
			assignedTo: values.assignedTo
		})
		if (visibilityError) {
			throw new Error(visibilityError)
		}

		const isPrivate = values.visibility === 'privada'
		const description = values.description.trim()

		return new Todo(
			title,
			description ? description : null,
			values.parentId || null,
			values.status,
			values.visibility,
			values.priority,
			values.dueDate ? values.dueDate : null,
			isPrivate ? null : values.unidadId || null,
			isPrivate ? null : values.assignedTo || null,
			values.deviceId || null,
			values.locationId || null,
			values.employeeId || null,
			parseChecklistLines(values.checklistItemsText),
			values.version
		)
	}

	toCreatePayload(): CreateTodoPayload {
		return {
			title: this.title.value,
			description: this.description,
			parentId: this.parentId,
			status: this.status,
			visibility: this.visibility,
			priority: this.priority,
			dueDate: this.dueDate,
			unidadId: this.unidadId,
			assignedTo: this.assignedTo,
			deviceId: this.deviceId,
			locationId: this.locationId,
			employeeId: this.employeeId,
			...(this.checklistItems.length > 0 ? { checklistItems: [...this.checklistItems] } : {})
		}
	}

	toUpdatePayload(): UpdateTodoPayload {
		return {
			title: this.title.value,
			description: this.description,
			parentId: this.parentId,
			status: this.status,
			visibility: this.visibility,
			priority: this.priority,
			dueDate: this.dueDate,
			unidadId: this.unidadId,
			assignedTo: this.assignedTo,
			deviceId: this.deviceId,
			locationId: this.locationId,
			employeeId: this.employeeId,
			version: this.version
		}
	}
}
