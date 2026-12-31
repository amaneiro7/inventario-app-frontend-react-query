import { CategoryOptions } from '@/entities/category/domain/entity/CategoryOptions'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
import { StatusOptions } from '@/entities/status/status/domain/entity/StatusOptions'
import {
	buildCsvFromRows,
	type CsvColumn,
	downloadRowsAsCsv
} from '@/shared/lib/utils/exportToCsv'
import { printTableReport } from '@/shared/lib/utils/printReport'
import {
	buildDetailPath,
	resolveDeviceDisplayTitle,
	resolveEmployeeDisplayName
} from '@/features/entity-detail/model/detailFormatters'

export type AuditSeverity = 'high' | 'medium' | 'low'

export type AuditRuleId =
	| 'in_use_without_employee'
	| 'inactive_employee_with_device'
	| 'available_or_warehouse_with_employee'
	| 'child_parent_mismatch'
	| 'computer_without_network_identity'
	| 'duplicate_identifier'

export interface AuditRuleMeta {
	id: AuditRuleId
	label: string
	defaultSeverity: AuditSeverity
	recommendation: string
}

export const AUDIT_RULES: AuditRuleMeta[] = [
	{
		id: 'in_use_without_employee',
		label: 'En uso sin empleado asignado',
		defaultSeverity: 'high',
		recommendation: 'Asignar un responsable válido o actualizar el estatus a Disponible.'
	},
	{
		id: 'inactive_employee_with_device',
		label: 'Asignado a personal desvinculado',
		defaultSeverity: 'high',
		recommendation: 'Retirar el equipo del empleado inactivo o reasignarlo.'
	},
	{
		id: 'available_or_warehouse_with_employee',
		label: 'Disponible/Almacén con usuario asignado',
		defaultSeverity: 'medium',
		recommendation: 'Desvincular al usuario si está en almacén o cambiar estatus a En Uso.'
	},
	{
		id: 'child_parent_mismatch',
		label: 'Periférico desalineado con equipo principal',
		defaultSeverity: 'medium',
		recommendation: 'Sincronizar ubicación y usuario entre el periférico y su equipo principal.'
	},
	{
		id: 'computer_without_network_identity',
		label: 'Computadora activa sin IP o nombre',
		defaultSeverity: 'low',
		recommendation: 'Completar nombre de equipo y dirección IP en la ficha técnica.'
	},
	{
		id: 'duplicate_identifier',
		label: 'Serial o activo duplicado',
		defaultSeverity: 'high',
		recommendation: 'Verificar físicamente las etiquetas para corregir registros duplicados.'
	}
]

export const AUDIT_RULE_LABELS: Record<AuditRuleId, string> = Object.fromEntries(
	AUDIT_RULES.map(rule => [rule.id, rule.label])
) as Record<AuditRuleId, string>

export interface AuditFinding {
	id: string
	ruleId: AuditRuleId
	ruleLabel: string
	severity: AuditSeverity
	description: string
	deviceId: string
	deviceLabel: string
	serial: string
	statusName: string
	employeeId?: string
	employeeName?: string
	locationId?: string
	locationName?: string
	detailPath: string
	editPath: string
}

export interface AuditSummary {
	total: number
	high: number
	medium: number
	low: number
	byRule: Record<AuditRuleId, number>
}

export interface AuditFiltersState {
	severity: AuditSeverity | 'all'
	ruleId: AuditRuleId | 'all'
	search: string
}

const COMPUTER_CATEGORIES = new Set<string>([
	CategoryOptions.COMPUTER,
	CategoryOptions.LAPTOP,
	CategoryOptions.ALLINONE,
	CategoryOptions.SERVER
])

const RETIRED_STATUSES = new Set<string>([
	StatusOptions.DESINCORPORADO,
	StatusOptions.PORDESINCORPORAR
])

function createFinding(
	device: DeviceDto,
	ruleId: AuditRuleId,
	severity: AuditSeverity,
	description: string
): AuditFinding {
	const employeeName = device.employee ? resolveEmployeeDisplayName(device.employee) : undefined
	return {
		id: `${ruleId}:${device.id}`,
		ruleId,
		ruleLabel: AUDIT_RULE_LABELS[ruleId],
		severity,
		description,
		deviceId: device.id,
		deviceLabel: resolveDeviceDisplayTitle(device),
		serial: device.serial || 'Sin serial',
		statusName: device.status?.name ?? 'Sin estatus',
		employeeId: device.employeeId || undefined,
		employeeName,
		locationId: device.locationId || undefined,
		locationName: device.location?.name,
		detailPath: buildDetailPath('device', device.id),
		editPath: `/form/device/edit/${encodeURIComponent(device.id)}`
	}
}

function normalizeIdentifier(value?: string | null): string {
	return (value ?? '').trim().toUpperCase()
}

/**
 * Ejecuta las reglas de consistencia sobre un lote de dispositivos y empleados desvinculados.
 */
export function analyzeInventoryConsistency({
	devices,
	inactiveEmployees = []
}: {
	devices: readonly DeviceDto[]
	inactiveEmployees?: readonly EmployeeDto[]
}): AuditFinding[] {
	const findings: AuditFinding[] = []
	const inactiveEmployeeIds = new Set(
		inactiveEmployees.filter(emp => !emp.isStillWorking).map(emp => emp.id)
	)
	const deviceMap = new Map(devices.map(device => [device.id, device]))
	const serialCounts = new Map<string, number>()
	const activoCounts = new Map<string, number>()

	for (const device of devices) {
		const serial = normalizeIdentifier(device.serial)
		if (serial) {
			serialCounts.set(serial, (serialCounts.get(serial) ?? 0) + 1)
		}
		const activo = normalizeIdentifier(device.activo)
		if (activo) {
			activoCounts.set(activo, (activoCounts.get(activo) ?? 0) + 1)
		}
	}

	for (const device of devices) {
		const employeeId = device.employeeId ?? ''
		const hasEmployee = Boolean(employeeId)
		const statusId = device.statusId

		if (statusId === StatusOptions.INUSE && !hasEmployee) {
			findings.push(
				createFinding(
					device,
					'in_use_without_employee',
					'high',
					'El equipo figura "En Uso" pero no tiene ningún usuario asignado.'
				)
			)
		}

		const isEmployeeInactive =
			device.employee?.isStillWorking === false ||
			(hasEmployee && inactiveEmployeeIds.has(employeeId))

		if (hasEmployee && isEmployeeInactive && !RETIRED_STATUSES.has(statusId)) {
			findings.push(
				createFinding(
					device,
					'inactive_employee_with_device',
					'high',
					`Asignado a ${device.employee ? resolveEmployeeDisplayName(device.employee) : employeeId} (empleado inactivo).`
				)
			)
		}

		if (
			hasEmployee &&
			(statusId === StatusOptions.DISPONIBLE || statusId === StatusOptions.INALMACEN)
		) {
			findings.push(
				createFinding(
					device,
					'available_or_warehouse_with_employee',
					'medium',
					`Tiene estatus "${device.status?.name ?? statusId}" pero conserva usuario asignado.`
				)
			)
		}

		if (device.parentDeviceId) {
			const parent = deviceMap.get(device.parentDeviceId)
			if (
				parent &&
				(parent.locationId !== device.locationId || parent.employeeId !== device.employeeId)
			) {
				findings.push(
					createFinding(
						device,
						'child_parent_mismatch',
						'medium',
						`Su ubicación o usuario difiere del equipo principal (${resolveDeviceDisplayTitle(parent)}).`
					)
				)
			}
		}

		if (
			statusId === StatusOptions.INUSE &&
			COMPUTER_CATEGORIES.has(device.categoryId) &&
			device.computer &&
			(!device.computer.ipAddress?.trim() || !device.computer.computerName?.trim())
		) {
			findings.push(
				createFinding(
					device,
					'computer_without_network_identity',
					'low',
					'Falta dirección IP o nombre de equipo en computadora activa.'
				)
			)
		}

		const normSerial = normalizeIdentifier(device.serial)
		const normActivo = normalizeIdentifier(device.activo)
		const duplicateReasons: string[] = []
		if (normSerial && (serialCounts.get(normSerial) ?? 0) > 1) {
			duplicateReasons.push(`Serial "${device.serial}"`)
		}
		if (normActivo && (activoCounts.get(normActivo) ?? 0) > 1) {
			duplicateReasons.push(`Activo "${device.activo}"`)
		}
		if (duplicateReasons.length > 0) {
			findings.push(
				createFinding(
					device,
					'duplicate_identifier',
					'high',
					`Identificador repetido en el lote analizado: ${duplicateReasons.join(' y ')}.`
				)
			)
		}
	}

	const severityWeight: Record<AuditSeverity, number> = { high: 0, medium: 1, low: 2 }
	return findings.sort((a, b) => severityWeight[a.severity] - severityWeight[b.severity])
}

/**
 * Resume conteos totales, por severidad y por regla de auditoría.
 */
export function summarizeAuditFindings(findings: readonly AuditFinding[]): AuditSummary {
	const byRule = Object.fromEntries(AUDIT_RULES.map(rule => [rule.id, 0])) as Record<
		AuditRuleId,
		number
	>
	let high = 0
	let medium = 0
	let low = 0

	for (const finding of findings) {
		byRule[finding.ruleId] = (byRule[finding.ruleId] ?? 0) + 1
		if (finding.severity === 'high') high += 1
		else if (finding.severity === 'medium') medium += 1
		else low += 1
	}

	return { total: findings.length, high, medium, low, byRule }
}

/**
 * Filtra hallazgos por severidad, regla y término de búsqueda.
 */
export function filterAuditFindings(
	findings: readonly AuditFinding[],
	filters: AuditFiltersState
): AuditFinding[] {
	const needle = filters.search.trim().toLowerCase()

	return findings.filter(finding => {
		if (filters.severity !== 'all' && finding.severity !== filters.severity) {
			return false
		}
		if (filters.ruleId !== 'all' && finding.ruleId !== filters.ruleId) {
			return false
		}
		if (!needle) return true

		return (
			finding.deviceLabel.toLowerCase().includes(needle) ||
			finding.serial.toLowerCase().includes(needle) ||
			finding.ruleLabel.toLowerCase().includes(needle) ||
			finding.description.toLowerCase().includes(needle) ||
			(finding.employeeName?.toLowerCase().includes(needle) ?? false) ||
			(finding.locationName?.toLowerCase().includes(needle) ?? false)
		)
	})
}

const SEVERITY_LABEL: Record<AuditSeverity, string> = {
	high: 'Alta',
	medium: 'Media',
	low: 'Baja'
}

export const AUDIT_REPORT_COLUMNS: CsvColumn<AuditFinding>[] = [
	{ header: 'Severidad', getValue: f => SEVERITY_LABEL[f.severity] },
	{ header: 'Regla', getValue: f => f.ruleLabel },
	{ header: 'Dispositivo', getValue: f => f.deviceLabel },
	{ header: 'Serial', getValue: f => f.serial },
	{ header: 'Estatus', getValue: f => f.statusName },
	{ header: 'Empleado', getValue: f => f.employeeName ?? '' },
	{ header: 'Ubicación', getValue: f => f.locationName ?? '' },
	{ header: 'Detalle', getValue: f => f.description }
]

/**
 * Construye contenido CSV seguro con BOM UTF-8 para exportar los hallazgos de auditoría.
 */
export function buildAuditCsv(findings: readonly AuditFinding[]): string {
	return buildCsvFromRows(findings, AUDIT_REPORT_COLUMNS)
}

/**
 * Dispara la descarga en el navegador de los hallazgos filtrados en CSV.
 */
export function downloadAuditCsv(findings: readonly AuditFinding[]): void {
	downloadRowsAsCsv({
		rows: findings,
		columns: AUDIT_REPORT_COLUMNS,
		filenamePrefix: 'auditoria-inventario'
	})
}

/**
 * Abre una vista limpia de impresión / guardado en PDF con los hallazgos visibles.
 */
export function printAuditReport(
	findings: readonly AuditFinding[],
	summary?: { total: number; high: number; medium: number; low: number }
): void {
	printTableReport({
		title: 'Auditoría de Consistencia de Inventario',
		subtitle: 'Hallazgos visibles según filtros activos',
		summaryCards: summary
			? [
					{ label: 'Total hallazgos', value: summary.total },
					{ label: 'Severidad alta', value: summary.high },
					{ label: 'Severidad media', value: summary.medium },
					{ label: 'Severidad baja', value: summary.low }
				]
			: undefined,
		rows: findings,
		columns: AUDIT_REPORT_COLUMNS
	})
}
