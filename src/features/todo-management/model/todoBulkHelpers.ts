import { BadRequestError } from '@/entities/shared/domain/errors/BadRequestError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import type { BulkTodoFormValues } from '@/entities/todo/domain/todo.types'
import type { SoftwareSelectOption } from '@/features/software-management/ui/SoftwareSelectField'

export const INITIAL_BULK_FORM: BulkTodoFormValues = {
	mode: 'json',
	batchName: '',
	batchDescription: '',
	visibility: 'equipo',
	priority: 'MEDIUM',
	dueDate: '',
	unidadId: '',
	assignedTo: '',
	titleTemplate: 'Mantenimiento preventivo {{computerName}} ({{serial}})',
	descriptionTemplate: 'Equipo {{activo}} ubicado en {{locationName}}.',
	deviceIds: [],
	checklistItemsText: '',
	file: null
}

export function buildBulkVisibilityOptions({
	canCreateTeam,
	canAssign,
	canUseTeamVisibility
}: {
	canCreateTeam: boolean
	canAssign: boolean
	canUseTeamVisibility: boolean
}): SoftwareSelectOption[] {
	const opts: SoftwareSelectOption[] = []
	if (canCreateTeam) {
		opts.push({
			value: 'equipo',
			label: 'Equipo (Cola)',
			disabled: !canUseTeamVisibility
		})
	}
	if (canAssign) {
		opts.push({ value: 'asignada', label: 'Asignada' })
	}
	if (opts.length === 0) {
		opts.push({
			value: 'equipo',
			label: 'Equipo (Cola)',
			disabled: !canUseTeamVisibility
		})
	}
	return opts
}

export function appendBulkPlaceholder(currentTemplate: string, placeholder: string): string {
	return currentTemplate ? `${currentTemplate} ${placeholder}` : placeholder
}

export function resolveBulkSubmitErrorTitle(err: unknown, mode: 'json' | 'excel'): string {
	if (err instanceof ForbiddenError) {
		return mode === 'excel'
			? 'Validación ABAC o de alcance rechazada en Excel (403)'
			: 'Acceso denegado o fuera de alcance (403)'
	}
	if (err instanceof BadRequestError) {
		return 'Lote inválido o excede 300 tareas (400)'
	}
	return 'No se pudo generar el lote'
}
