import type { HistoryDto, HistoryEntityType } from '../domain/dto/History.dto'

export const HISTORY_ENTITY_TYPE_LABELS: Record<string, string> = {
	DEVICE: 'Dispositivo',
	EMPLOYEE: 'Empleado',
	USER: 'Usuario',
	SOFTWARE: 'Software',
	SOFTWARE_LICENSE: 'Licencia de Software',
	SOFTWARE_ASSIGNMENT: 'Asignación de Software',
	MANUAL: 'Manual',
	KNOWN_ERROR: 'Error Conocido',
	SHIPMENT: 'Envío',
	ACCESS_POLICY: 'Política de Acceso',
	PERMISSION_GROUP: 'Grupo de Permisos'
}

export interface HistoryEntitySummary {
	entityType: HistoryEntityType
	typeLabel: string
	targetLabel: string
	categoryOrSubLabel: string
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
		history.entityType ?? (history.device ? 'DEVICE' : 'DEVICE')
	const typeLabel = resolveHistoryEntityTypeLabel(
		history.entityType,
		Boolean(history.device || history.deviceId)
	)
	const targetId = history.entityId ?? history.deviceId ?? history.employeeId ?? undefined

	if (entityType === 'DEVICE' || (!history.entityType && (history.device || history.deviceId))) {
		const serialOrModel =
			history.device?.serial ||
			readSnapshotString(history.newData, ['serial', 'computerName']) ||
			readSnapshotString(history.oldData, ['serial', 'computerName']) ||
			history.deviceId ||
			targetId ||
			history.id
		const categoryName = history.device?.category?.name ?? typeLabel
		const id = history.deviceId ?? history.entityId
		return {
			entityType,
			typeLabel,
			targetLabel: serialOrModel,
			categoryOrSubLabel: categoryName,
			editUrl: id ? `/form/device/edit/${encodeURIComponent(id)}` : undefined,
			detailUrl: id ? `/device/${encodeURIComponent(id)}` : undefined
		}
	}

	if (entityType === 'EMPLOYEE' || (!history.entityType && history.employee)) {
		const empName = history.employee
			? [history.employee.name, history.employee.lastName].filter(Boolean).join(' ').trim() ||
				history.employee.userName
			: readSnapshotString(history.newData, ['userName', 'name', 'email']) ||
				readSnapshotString(history.oldData, ['userName', 'name', 'email']) ||
				targetId ||
				history.id
		const id = history.employeeId ?? history.entityId
		return {
			entityType,
			typeLabel,
			targetLabel: empName,
			categoryOrSubLabel: typeLabel,
			editUrl: id ? `/form/employee/edit/${encodeURIComponent(id)}` : undefined,
			detailUrl: id ? `/employee/${encodeURIComponent(id)}` : undefined
		}
	}

	const genericLabel =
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
	if (targetId) {
		if (entityType === 'SHIPMENT')
			editUrl = `/form/shipment/edit/${encodeURIComponent(targetId)}`
		else if (entityType === 'ACCESS_POLICY')
			editUrl = `/form/access-policy/edit/${encodeURIComponent(targetId)}`
		else if (entityType === 'PERMISSION_GROUP')
			editUrl = `/form/permission-groups/edit/${encodeURIComponent(targetId)}`
	}

	return {
		entityType,
		typeLabel,
		targetLabel: genericLabel,
		categoryOrSubLabel: typeLabel,
		editUrl
	}
}
