import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'

export interface SuggestedLinkedDevice {
	id: string
	serial: string
	categoryName: string
	relationType: 'peripheral' | 'parent'
	relatedToSerial: string
}

/**
 * Recopila periféricos vinculados y equipos principales relacionados con los dispositivos seleccionados
 * que todavía no forman parte del listado actual.
 */
export function collectLinkedDevices(
	selectedIds: readonly string[],
	devicesById: ReadonlyMap<string, DeviceDto>
): SuggestedLinkedDevice[] {
	const selectedSet = new Set(selectedIds)
	const seen = new Set<string>()
	const suggestions: SuggestedLinkedDevice[] = []

	for (const deviceId of selectedIds) {
		const device = devicesById.get(deviceId)
		if (!device) continue

		const baseSerial = device.serial || device.id

		for (const peripheral of device.peripherals ?? []) {
			if (selectedSet.has(peripheral.id) || seen.has(peripheral.id)) continue
			seen.add(peripheral.id)
			suggestions.push({
				id: peripheral.id,
				serial: peripheral.serial || peripheral.id,
				categoryName: peripheral.category?.name ?? 'Periférico',
				relationType: 'peripheral',
				relatedToSerial: baseSerial
			})
		}

		const parent = device.parentDevice
		if (parent && !selectedSet.has(parent.id) && !seen.has(parent.id)) {
			seen.add(parent.id)
			suggestions.push({
				id: parent.id,
				serial: parent.serial || parent.id,
				categoryName: parent.category?.name ?? 'Equipo principal',
				relationType: 'parent',
				relatedToSerial: baseSerial
			})
		}
	}

	return suggestions
}
