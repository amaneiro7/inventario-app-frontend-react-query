import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'

const FORMULA_PREFIX_REGEX = /^[=+@\t\r]/

const CSV_HEADERS = [
	'Usuario',
	'Ubicación',
	'Dirección IP',
	'Serial',
	'Activo',
	'Categoría',
	'Marca',
	'Modelo',
	'Nombre de Equipo',
	'Sistema Operativo',
	'Observaciones'
] as const

/**
 * Escapes a CSV cell according to RFC-4180, normalizes line breaks into spaces,
 * and neutralizes spreadsheet formula injection prefixes.
 */
export function escapeCsvCell(value: unknown): string {
	if (value === null || value === undefined) {
		return ''
	}

	const raw = String(value)
	const neutralized = FORMULA_PREFIX_REGEX.test(raw) ? `'${raw}` : raw
	const singleLine = neutralized.replace(/\r?\n|\r/g, ' ')

	if (/[",]/.test(singleLine)) {
		return `"${singleLine.replaceAll('"', '""')}"`
	}

	return singleLine
}

/**
 * Builds a UTF-8 BOM CSV string from the selected devices list.
 */
export function buildSelectedDevicesCsv(devices: readonly DeviceDto[]): string {
	const headerLine = CSV_HEADERS.map(escapeCsvCell).join(',')
	const rows = devices.map(device => {
		const cells = [
			device.employee?.userName ?? '',
			device.location?.name ?? '',
			device.computer?.ipAddress ?? '',
			device.serial ?? '',
			device.activo ?? '',
			device.category?.name ?? '',
			device.brand?.name ?? '',
			device.model?.name ?? '',
			device.computer?.computerName ?? '',
			device.computer?.operatingSystem?.name ?? '',
			device.observation ?? ''
		]
		return cells.map(escapeCsvCell).join(',')
	})

	return `\uFEFF${[headerLine, ...rows].join('\r\n')}`
}

/**
 * Triggers a browser CSV download for the currently selected devices.
 */
export function downloadSelectedDevicesCsv(
	devices: readonly DeviceDto[],
	filenamePrefix = 'equipos-seleccionados'
): void {
	if (devices.length === 0) return

	const csvContent = buildSelectedDevicesCsv(devices)
	const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
	const url = URL.createObjectURL(blob)
	const dateStamp = new Date().toISOString().slice(0, 10)

	const link = document.createElement('a')
	link.href = url
	link.setAttribute('download', `${filenamePrefix}-${dateStamp}.csv`)
	document.body.appendChild(link)
	link.click()
	document.body.removeChild(link)
	URL.revokeObjectURL(url)
}
