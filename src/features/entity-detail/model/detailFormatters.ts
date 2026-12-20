import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
import { type HistoryDto } from '@/entities/history/domain/dto/History.dto'
import { StatusOptions } from '@/entities/status/status/domain/entity/StatusOptions'
import { type BadgeProps } from '@/shared/ui/Badge'

export type DetailEntityKind = 'device' | 'employee' | 'location'

/**
 * Construye la ruta canónica de vista de detalle para un recurso.
 */
export function buildDetailPath(kind: DetailEntityKind, id: string): string {
	return `/${kind}/${encodeURIComponent(id)}`
}

/**
 * Obtiene un título legible para la ficha del dispositivo.
 */
export function resolveDeviceDisplayTitle(device: DeviceDto): string {
	if (device.computer?.computerName) {
		return device.computer.computerName
	}
	if (device.serial) {
		return `${device.category?.name ?? 'Dispositivo'} · ${device.serial}`
	}
	const categoryModel = [device.category?.name, device.brand?.name, device.model?.name]
		.filter(Boolean)
		.join(' ')
	return categoryModel || `Dispositivo ${device.id}`
}

/**
 * Mapea el estatus de inventario de un dispositivo a la variante semántica de Badge.
 */
export function resolveDeviceStatusBadgeVariant(
	statusId?: string | null
): NonNullable<BadgeProps['variant']> {
	switch (statusId) {
		case StatusOptions.INUSE:
			return 'success-soft'
		case StatusOptions.DISPONIBLE:
			return 'info-soft'
		case StatusOptions.PRESTAMO:
		case StatusOptions.CONTINGENCIA:
		case StatusOptions.GUARDIA:
		case StatusOptions.JORNADA:
			return 'warning-soft'
		case StatusOptions.PORDESINCORPORAR:
		case StatusOptions.DESINCORPORADO:
			return 'danger-soft'
		default:
			return 'neutral'
	}
}

/**
 * Obtiene el nombre completo o nombre de usuario de un empleado.
 */
export function resolveEmployeeDisplayName(employee: EmployeeDto): string {
	const fullName = [employee.name, employee.lastName].filter(Boolean).join(' ').trim()
	return fullName || employee.userName || employee.email || employee.id
}

/**
 * Ordena las entradas de historial de más reciente a más antigua y resume campos cambiados.
 */
export function sortHistoryEntries(history?: HistoryDto[] | null): HistoryDto[] {
	if (!history || history.length === 0) return []
	return [...history].sort((a, b) => {
		const dateA = new Date(a.updatedAt || a.createdAt).getTime() || 0
		const dateB = new Date(b.updatedAt || b.createdAt).getTime() || 0
		return dateB - dateA
	})
}

/**
 * Resuelve el nombre del usuario responsable de una entrada de historial.
 */
export function resolveHistoryAuthor(entry: HistoryDto): string {
	const emp = entry.user?.employee
	if (!emp) return 'Sistema'
	const fullName = [emp.name, emp.lastName].filter(Boolean).join(' ').trim()
	return fullName || emp.userName || emp.email || 'Sistema'
}

/**
 * Formatea una fecha ISO de manera legible en español.
 */
export function formatDetailDateTime(value?: string | null): string {
	if (!value) return '—'
	const parsed = new Date(value)
	if (Number.isNaN(parsed.getTime())) return '—'
	return new Intl.DateTimeFormat('es-VE', {
		dateStyle: 'medium',
		timeStyle: 'short'
	}).format(parsed)
}
