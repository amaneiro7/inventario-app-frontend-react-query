import type { HistoryDto, HistoryEntityType } from '../domain/dto/History.dto'

export const HISTORY_ENTITY_TYPE_LABELS: Record<string, string> = {
	DEVICE: 'Dispositivo',
	EMPLOYEE: 'Empleado',
	USER: 'Usuario',
	SOFTWARE: 'Software',
	SOFTWARE_LICENSE: 'Licencia de Software',
	SOFTWARE_ASSIGNMENT: 'Asignación de Software',
	SOFTWARE_PROFILE: 'Perfil de Software',
	TODO: 'Tarea (To-Do)',
	MANUAL: 'Manual',
	KNOWN_ERROR: 'Error Conocido',
	SHIPMENT: 'Envío',
	ACCESS_POLICY: 'Política de Acceso',
	PERMISSION_GROUP: 'Grupo de Permisos',
	OPERATING_SYSTEM: 'Sistema Operativo'
}

export interface HistoryEntitySummary {
	entityType: HistoryEntityType
	typeLabel: string
	targetLabel: string
	subLabel?: string | null
	categoryOrSubLabel: string
	targetExists: boolean
	editUrl?: string
	detailUrl?: string
}

function readSnapshotString(
	snapshot: Record<string, unknown> | undefined | null,
	keys: readonly string[]
): string | undefined {
	if (!snapshot) return undefined
	for (const key of keys) {
		const value = snapshot[key]
		if (typeof value === 'string' && value.trim().length > 0) {
			return value.trim()
		}
	}
	return undefined
}

/**
 * Resuelve de forma segura el autor responsable de una entrada de historial.
 */
export function resolveHistoryUserName(history: Pick<HistoryDto, 'user'>): string {
	const emp = history.user?.employee
	if (emp) {
		const fullName = [emp.name, emp.lastName].filter(Boolean).join(' ').trim()
		if (fullName) return fullName
		if (emp.userName) return emp.userName
	}
	if (history.user?.userName) {
		return history.user.userName
	}
	return 'Sistema'
}

/**
 * Obtiene la etiqueta legible para el tipo de entidad polimórfica del historial.
 */
export function resolveHistoryEntityTypeLabel(
	entityType?: HistoryEntityType,
	hasDevice = false
): string {
	if (entityType) {
		return HISTORY_ENTITY_TYPE_LABELS[entityType] ?? entityType
	}
	return hasDevice ? HISTORY_ENTITY_TYPE_LABELS.DEVICE : 'Registro'
}

/**
 * Extrae resumen legible y rutas opcionales de navegación a partir de cualquier evento polimórfico.
 */
export function resolveHistoryEntitySummary(history: HistoryDto): HistoryEntitySummary {
	const entityType: HistoryEntityType =
		history.entityType ?? history.targetEntity?.entityType ?? 'DEVICE'
	const typeLabel = resolveHistoryEntityTypeLabel(
		entityType,
		Boolean(history.device || history.deviceId)
	)
	const targetExists = history.targetEntity ? history.targetEntity.exists : true
	const subLabel = history.targetEntity?.sublabel ?? null
	const targetId =
		history.targetEntity?.id ??
		history.entityId ??
		history.deviceId ??
		history.employeeId ??
		undefined

	if (entityType === 'DEVICE' || (!history.entityType && (history.device || history.deviceId))) {
		const serialOrModel =
			history.device?.serial ||
			history.targetEntity?.label ||
			readSnapshotString(history.newData, ['serial', 'computerName']) ||
			readSnapshotString(history.oldData, ['serial', 'computerName']) ||
			history.deviceId ||
			targetId ||
			history.id
		const categoryName = history.device?.category?.name ?? typeLabel
		const id = history.deviceId ?? targetId
		return {
			entityType,
			typeLabel,
			targetLabel: serialOrModel,
			subLabel,
			categoryOrSubLabel: categoryName,
			targetExists,
			editUrl: targetExists && id ? `/form/device/edit/${encodeURIComponent(id)}` : undefined,
			detailUrl: targetExists && id ? `/device/${encodeURIComponent(id)}` : undefined
		}
	}

	if (entityType === 'EMPLOYEE' || (!history.entityType && history.employee)) {
		const empName =
			(history.employee
				? [history.employee.name, history.employee.lastName]
						.filter(Boolean)
						.join(' ')
						.trim() || history.employee.userName
				: undefined) ||
			history.targetEntity?.label ||
			readSnapshotString(history.newData, ['userName', 'name', 'email']) ||
			readSnapshotString(history.oldData, ['userName', 'name', 'email']) ||
			targetId ||
			history.id
		const id = history.employeeId ?? targetId
		return {
			entityType,
			typeLabel,
			targetLabel: empName,
			subLabel,
			categoryOrSubLabel: typeLabel,
			targetExists,
			editUrl:
				targetExists && id ? `/form/employee/edit/${encodeURIComponent(id)}` : undefined,
			detailUrl: targetExists && id ? `/employee/${encodeURIComponent(id)}` : undefined
		}
	}

	const genericLabel =
		history.targetEntity?.label ||
		readSnapshotString(history.newData, [
			'title',
			'name',
			'code',
			'shipmentCode',
			'userName'
		]) ||
		readSnapshotString(history.oldData, [
			'title',
			'name',
			'code',
			'shipmentCode',
			'userName'
		]) ||
		targetId ||
		history.id

	let editUrl: string | undefined
	let detailUrl: string | undefined
	if (targetExists && targetId) {
		if (entityType === 'SHIPMENT')
			editUrl = `/form/shipment/edit/${encodeURIComponent(targetId)}`
		else if (entityType === 'ACCESS_POLICY')
			editUrl = `/form/access-policy/edit/${encodeURIComponent(targetId)}`
		else if (entityType === 'PERMISSION_GROUP')
			editUrl = `/form/permission-groups/edit/${encodeURIComponent(targetId)}`
		else if (entityType === 'OPERATING_SYSTEM')
			editUrl = `/form/operating-system/edit/${encodeURIComponent(targetId)}`
		else if (entityType === 'TODO') detailUrl = '/todos'
		else if (entityType === 'SOFTWARE_PROFILE') {
			editUrl = `/form/software-profile/edit/${encodeURIComponent(targetId)}`
			detailUrl = '/software?tab=profiles'
		} else if (entityType === 'MANUAL') {
			editUrl = `/form/manual/edit/${encodeURIComponent(targetId)}`
			detailUrl = '/knowledge-base?tab=manuals'
		} else if (entityType === 'KNOWN_ERROR') {
			editUrl = `/form/known-error/edit/${encodeURIComponent(targetId)}`
			detailUrl = '/knowledge-base?tab=known-errors'
		}
	}

	return {
		entityType,
		typeLabel,
		targetLabel: genericLabel,
		subLabel,
		categoryOrSubLabel: typeLabel,
		targetExists,
		editUrl,
		detailUrl
	}
}
