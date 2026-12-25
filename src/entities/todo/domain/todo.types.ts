import { type BadgeProps } from '@/shared/ui/Badge'
import { Todo, validateTodoVisibilityRules } from './entity/Todo'
import { TodoBulkBatch } from './entity/TodoBulkBatch'
import { TodoBatchName } from './value-object/TodoBatchName'
import { TodoBulkDeviceIds } from './value-object/TodoBulkDeviceIds'
import { TodoTitle } from './value-object/TodoTitle'

export const TODO_STATUSES = [
	'pendiente',
	'en_progreso',
	'bloqueada',
	'completada',
	'cancelada',
	'eliminada'
] as const

export type TodoStatus = (typeof TODO_STATUSES)[number]

export const TODO_STATUS_LABELS: Record<TodoStatus, string> = {
	pendiente: 'Pendiente',
	en_progreso: 'En progreso',
	bloqueada: 'Bloqueada',
	completada: 'Completada',
	cancelada: 'Cancelada',
	eliminada: 'Eliminada'
}

export const TODO_STATUS_BADGE_VARIANT: Record<TodoStatus, NonNullable<BadgeProps['variant']>> = {
	pendiente: 'warning-soft',
	en_progreso: 'info-soft',
	bloqueada: 'danger-soft',
	completada: 'success-soft',
	cancelada: 'neutral',
	eliminada: 'danger-soft'
}

export const TODO_VISIBILITIES = ['privada', 'equipo', 'asignada'] as const
export type TodoVisibility = (typeof TODO_VISIBILITIES)[number]

export const TODO_VISIBILITY_LABELS: Record<TodoVisibility, string> = {
	privada: 'Privada',
	equipo: 'Equipo (Cola)',
	asignada: 'Asignada'
}

export const TODO_VISIBILITY_BADGE_VARIANT: Record<
	TodoVisibility,
	NonNullable<BadgeProps['variant']>
> = {
	privada: 'neutral',
	equipo: 'info-soft',
	asignada: 'success-soft'
}

export const TODO_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const
export type TodoPriority = (typeof TODO_PRIORITIES)[number]

export const TODO_PRIORITY_LABELS: Record<TodoPriority, string> = {
	LOW: 'Baja',
	MEDIUM: 'Media',
	HIGH: 'Alta',
	URGENT: 'Urgente'
}

export const TODO_PRIORITY_BADGE_VARIANT: Record<
	TodoPriority,
	NonNullable<BadgeProps['variant']>
> = {
	LOW: 'neutral',
	MEDIUM: 'info-soft',
	HIGH: 'warning-soft',
	URGENT: 'danger-soft'
}

export const MAX_TODO_BULK_ITEMS = 300

export const BULK_TEMPLATE_PLACEHOLDERS = [
	'{{serial}}',
	'{{activo}}',
	'{{computerName}}',
	'{{locationName}}'
] as const

export interface TodoChecklistItemDto {
	id: string
	todoId?: string
	label: string
	isCompleted: boolean
	position?: number
	createdAt?: string
	updatedAt?: string
}

export interface TodoCommentDto {
	id: string
	todoId?: string
	userId?: string
	body: string
	author?: {
		id: string
		userName?: string | null
		employee?: { name?: string | null; lastName?: string | null } | null
	} | null
	user?: {
		id: string
		userName?: string | null
		employee?: { name?: string | null; lastName?: string | null } | null
	} | null
	createdAt: string
}

export interface TodoBatchDto {
	id: string
	name: string
	description?: string | null
	sourceType?: string
	totalCount?: number
	completedCount?: number
	pendingCount?: number
	progressPercent?: number
	createdBy?: string
	creator?: { id: string; userName?: string | null } | null
	todos?: TodoDto[]
	createdAt?: string
	updatedAt?: string
}

export interface TodoDto {
	id: string
	title: string
	description: string | null
	parentId: string | null
	status: TodoStatus
	visibility: TodoVisibility
	priority: TodoPriority
	dueDate: string | null
	unidadId: string | null
	assignedTo: string | null
	createdBy?: string
	deviceId: string | null
	locationId: string | null
	employeeId: string | null
	batchId?: string | null
	version: number
	creator?: {
		id: string
		userName?: string | null
		employee?: { name?: string | null; lastName?: string | null } | null
	} | null
	assignedUser?: {
		id: string
		userName?: string | null
		employee?: { name?: string | null; lastName?: string | null } | null
	} | null
	unidad?: { id: string; name: string } | null
	device?: {
		id: string
		serial?: string | null
		activo?: string | null
		computer?: { computerName?: string | null } | null
	} | null
	location?: { id: string; name: string } | null
	employee?: {
		id: string
		userName?: string | null
		name?: string | null
		lastName?: string | null
	} | null
	batch?: Pick<TodoBatchDto, 'id' | 'name'> | null
	checklistItems?: TodoChecklistItemDto[]
	comments?: TodoCommentDto[]
	subtasks?: TodoDto[]
	createdAt?: string
	updatedAt?: string
}

export interface TodoQueryParams {
	pageNumber?: number
	pageSize?: number
	search?: string
	status?: string
	visibility?: string
	priority?: string
	unidadId?: string
	assignedTo?: string
	deviceId?: string
	locationId?: string
	employeeId?: string
	batchId?: string
	unassignedOnly?: boolean
}

export interface CreateTodoPayload {
	title: string
	description?: string | null
	parentId?: string | null
	status?: TodoStatus
	visibility?: TodoVisibility
	priority?: TodoPriority
	dueDate?: string | null
	unidadId?: string | null
	assignedTo?: string | null
	deviceId?: string | null
	locationId?: string | null
	employeeId?: string | null
	checklistItems?: string[]
}

export interface UpdateTodoPayload {
	title?: string
	description?: string | null
	parentId?: string | null
	status?: TodoStatus
	visibility?: TodoVisibility
	priority?: TodoPriority
	dueDate?: string | null
	unidadId?: string | null
	assignedTo?: string | null
	deviceId?: string | null
	locationId?: string | null
	employeeId?: string | null
	version: number
}

export interface TodoFormValues {
	id?: string
	title: string
	description: string
	parentId: string
	status: TodoStatus
	visibility: TodoVisibility
	priority: TodoPriority
	dueDate: string
	unidadId: string
	assignedTo: string
	deviceId: string
	locationId: string
	employeeId: string
	checklistItemsText: string
	version: number
}

export interface BulkTodoJsonPayload {
	batchName: string
	batchDescription?: string
	visibility?: 'equipo' | 'asignada'
	priority?: TodoPriority
	dueDate?: string
	unidadId?: string
	assignedTo?: string
	titleTemplate: string
	descriptionTemplate?: string
	deviceIds: string[]
	checklistItems?: string[]
}

export interface BulkTodoFormValues {
	mode: 'json' | 'excel'
	batchName: string
	batchDescription: string
	visibility: 'equipo' | 'asignada'
	priority: TodoPriority
	dueDate: string
	unidadId: string
	assignedTo: string
	titleTemplate: string
	descriptionTemplate: string
	deviceIds: string[]
	checklistItemsText: string
	file: File | null
}

export function parseChecklistLines(rawText: string): string[] {
	return rawText
		.split(/\r?\n/)
		.map(line => line.trim())
		.filter(Boolean)
}

export function validateTodoForm(values: TodoFormValues): string | null {
	if (!TodoTitle.isValid(values.title)) {
		return TodoTitle.invalidMessage()
	}
	return validateTodoVisibilityRules({
		visibility: values.visibility,
		unidadId: values.unidadId,
		assignedTo: values.assignedTo
	})
}

export function buildCreateTodoPayload(values: TodoFormValues): CreateTodoPayload {
	return Todo.create(values).toCreatePayload()
}

export function buildUpdateTodoPayload(values: TodoFormValues): UpdateTodoPayload {
	return Todo.create(values).toUpdatePayload()
}

export function mapTodoDtoToForm(todo: TodoDto): TodoFormValues {
	return {
		id: todo.id,
		title: todo.title,
		description: todo.description ?? '',
		parentId: todo.parentId ?? '',
		status: todo.status,
		visibility: todo.visibility,
		priority: todo.priority,
		dueDate: todo.dueDate ? todo.dueDate.slice(0, 10) : '',
		unidadId: todo.unidadId ?? '',
		assignedTo: todo.assignedTo ?? '',
		deviceId: todo.deviceId ?? '',
		locationId: todo.locationId ?? '',
		employeeId: todo.employeeId ?? '',
		checklistItemsText: '',
		version: todo.version ?? 0
	}
}

export function validateBulkTodoForm(values: BulkTodoFormValues): string | null {
	if (!TodoBatchName.isValid(values.batchName)) {
		return TodoBatchName.invalidMessage()
	}
	if (values.visibility === 'equipo' && !values.unidadId) {
		return 'Los lotes con visibilidad de equipo requieren seleccionar una unidad.'
	}
	if (values.visibility === 'asignada' && !values.assignedTo && values.mode === 'json') {
		return 'Los lotes asignados requieren seleccionar un responsable.'
	}
	if (values.mode === 'json') {
		if (values.titleTemplate.trim().length < 3) {
			return 'La plantilla de título debe tener al menos 3 caracteres.'
		}
		return TodoBulkDeviceIds.validate(values.deviceIds)
	}
	if (!values.file) {
		return 'Adjunta un archivo Excel (.xlsx) para procesar el lote.'
	}
	return null
}

export function buildBulkJsonPayload(values: BulkTodoFormValues): BulkTodoJsonPayload {
	return TodoBulkBatch.create(values).toJsonPayload()
}

export function buildBulkExcelFormData(values: BulkTodoFormValues): FormData {
	return TodoBulkBatch.create(values).toExcelFormData()
}

export function resolveTodoUserLabel(
	user?: {
		id?: string
		userName?: string | null
		employee?: { name?: string | null; lastName?: string | null } | null
	} | null,
	fallbackId?: string | null
): string {
	if (user?.employee) {
		const fullName = [user.employee.name, user.employee.lastName]
			.filter(Boolean)
			.join(' ')
			.trim()
		if (fullName) return fullName
	}
	if (user?.userName) return user.userName
	return fallbackId || 'Sin asignar'
}
