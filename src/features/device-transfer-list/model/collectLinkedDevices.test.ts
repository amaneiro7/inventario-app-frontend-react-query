import { describe, expect, it } from 'vitest'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { collectLinkedDevices } from './collectLinkedDevices'

describe('collectLinkedDevices', () => {
	it('sugiere periféricos de una computadora y el equipo principal de un periférico sin duplicar seleccionados', () => {
		const pc = {
			id: 'pc-1',
			serial: 'PC-001',
			peripherals: [
				{ id: 'mon-1', serial: 'MON-01', category: { name: 'Monitor' } },
				{ id: 'prt-1', serial: 'PRT-01', category: { name: 'Impresora' } }
			]
		} as unknown as DeviceDto

		const mouse = {
			id: 'mou-1',
			serial: 'MOU-01',
			parentDevice: {
				id: 'pc-2',
				serial: 'PC-002',
				category: { name: 'Computadora' }
			}
		} as unknown as DeviceDto

		const map = new Map<string, DeviceDto>([
			['pc-1', pc],
			['mou-1', mouse]
		])

		const suggestions = collectLinkedDevices(['pc-1', 'mon-1', 'mou-1'], map)

		expect(suggestions).toEqual([
			{
				id: 'prt-1',
				serial: 'PRT-01',
				categoryName: 'Impresora',
				relationType: 'peripheral',
				relatedToSerial: 'PC-001'
			},
			{
				id: 'pc-2',
				serial: 'PC-002',
				categoryName: 'Computadora',
				relationType: 'parent',
				relatedToSerial: 'MOU-01'
			}
		])
	})

	it('deduplica sugerencias cuando varios equipos apuntan al mismo parentDevice', () => {
		const m1 = {
			id: 'mon-1',
			serial: 'MON-01',
			parentDevice: { id: 'pc-1', serial: 'PC-001', category: { name: 'Computadora' } }
		} as unknown as DeviceDto
		const m2 = {
			id: 'mon-2',
			serial: 'MON-02',
			parentDevice: { id: 'pc-1', serial: 'PC-001', category: { name: 'Computadora' } }
		} as unknown as DeviceDto

		const map = new Map<string, DeviceDto>([
			['mon-1', m1],
			['mon-2', m2]
		])

		const suggestions = collectLinkedDevices(['mon-1', 'mon-2'], map)
		expect(suggestions).toHaveLength(1)
		expect(suggestions[0].id).toBe('pc-1')
	})
})
