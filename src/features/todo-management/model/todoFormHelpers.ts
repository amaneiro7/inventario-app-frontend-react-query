import { BadRequestError } from '@/entities/shared/domain/errors/BadRequestError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import {
	TODO_STATUS_LABELS,
	TODO_STATUSES,
	TODO_VISIBILITY_LABELS,
	type TodoFormValues,
	type TodoVisibility
} from '@/entities/todo/domain/todo.types'
import type { SoftwareSelectOption } from '@/features/software-management/ui/SoftwareSelectField'

export const INITIAL_TODO_FORM: TodoFormValues = {
	title: '',
	description: '',
	parentId: '',
	status: 'pendiente',
	visibility: 'privada',
	priority: 'MEDIUM',
	dueDate: '',
	unidadId: '',
	assignedTo: '',
	deviceId: '',
	locationId: '',
	employeeId: '',
	checklistItemsText: '',
	version: 0
}

export const TODO_FORM_STATUS_OPTIONS: SoftwareSelectOption[] = TODO_STATUSES.filter(
	s => s !== 'eliminada'
).map(value => ({
	value,
	label: TODO_STATUS_LABELS[value]
}))

export function buildTodoVisibilityOptions({
	canCreateTeam,
	canAssign,
	canUseTeamVisibility,
	editingVisibility
}: {
	canCreateTeam: boolean
	canAssign: boolean
	canUseTeamVisibility: boolean
	editingVisibility?: TodoVisibility
}): SoftwareSelectOption[] {
	const opts: SoftwareSelectOption[] = [
		{ value: 'privada', label: TODO_VISIBILITY_LABELS.privada }
	]
	if (canCreateTeam || editingVisibility === 'equipo') {
		opts.push({
			value: 'equipo',
			label: TODO_VISIBILITY_LABELS.equipo,
			disabled: !canUseTeamVisibility
		})
	}
	if (canAssign || editingVisibility === 'asignada') {
		opts.push({ value: 'asignada', label: TODO_VISIBILITY_LABELS.asignada })
	}
	return opts
}

export function resolveTodoSubmitErrorTitle(err: unknown): string {
	if (err instanceof ForbiddenError) {
		return 'Acceso denegado o fuera de alcance (403)'
	}
	if (err instanceof BadRequestError) {
		return 'Validación rechazada por el servidor (400)'
	}
	return 'No se pudo guardar la tarea'
}
