import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import {
	buildCsvFromRows,
	downloadRowsAsCsv,
	escapeCsvCell,
	type CsvColumn
} from '@/shared/lib/utils/exportToCsv'

export { escapeCsvCell }

const SELECTED_DEVICE_CSV_COLUMNS: readonly CsvColumn<DeviceDto>[] = [
	{ header: 'Usuario', getValue: device => device.employee?.userName ?? '' },
	{ header: 'Ubicación', getValue: device => device.location?.name ?? '' },
	{ header: 'Dirección IP', getValue: device => device.computer?.ipAddress ?? '' },
	{ header: 'Serial', getValue: device => device.serial ?? '' },
	{ header: 'Activo', getValue: device => device.activo ?? '' },
	{ header: 'Categoría', getValue: device => device.category?.name ?? '' },
	{ header: 'Marca', getValue: device => device.brand?.name ?? '' },
	{ header: 'Modelo', getValue: device => device.model?.name ?? '' },
	{ header: 'Nombre de Equipo', getValue: device => device.computer?.computerName ?? '' },
	{
		header: 'Sistema Operativo',
		getValue: device => device.computer?.operatingSystem?.name ?? ''
	},
	{ header: 'Observaciones', getValue: device => device.observation ?? '' }
]

/**
 * Builds a UTF-8 BOM CSV string from the selected devices list.
 */
export function buildSelectedDevicesCsv(devices: readonly DeviceDto[]): string {
	return buildCsvFromRows(devices, SELECTED_DEVICE_CSV_COLUMNS)
}

/**
 * Triggers a browser CSV download for the currently selected devices.
 */
export function downloadSelectedDevicesCsv(
	devices: readonly DeviceDto[],
	filenamePrefix = 'equipos-seleccionados'
): void {
	downloadRowsAsCsv({
		rows: devices,
		columns: SELECTED_DEVICE_CSV_COLUMNS,
		filenamePrefix
	})
}
