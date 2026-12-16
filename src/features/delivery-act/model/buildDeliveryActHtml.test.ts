import { describe, expect, it } from 'vitest'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
import { type ShipmentDto } from '@/entities/shipment/domain/dto/Shipment.dto'
import {
	buildEmployeeDeliveryActHtml,
	buildShipmentDeliveryActHtml
} from './buildDeliveryActHtml'

describe('buildDeliveryActHtml', () => {
	it('agrupa computadora con sus periféricos hijos y escapa HTML peligroso', () => {
		const pc = {
			id: 'pc-1',
			serial: 'PC-001',
			activo: 'ACT-10',
			category: { name: 'Computadora' },
			brand: { name: 'Dell' },
			model: { name: 'OptiPlex 7090' },
			location: { name: 'Sede Central' },
			computer: { computerName: 'BNC-PC01', ipAddress: '10.10.1.25' }
		} as unknown as DeviceDto

		const monitor = {
			id: 'mon-1',
			parentDeviceId: 'pc-1',
			serial: 'MON-999',
			activo: 'ACT-11',
			category: { name: 'Monitor' },
			brand: { name: 'Dell' },
			model: { name: 'P2422H' },
			location: { name: 'Sede Central' }
		} as unknown as DeviceDto

		const employee = {
			id: 'emp-1',
			userName: 'aperez',
			name: 'Ana <script>alert(1)</script>',
			lastName: 'Pérez',
			nationality: 'V',
			cedula: 12345678,
			email: 'aperez@bnc.com.ve',
			cargo: { name: 'Analista' },
			unidad: { name: 'Finanzas' },
			location: { name: 'Sede Central' },
			devices: [monitor, pc]
		} as unknown as EmployeeDto

		const html = buildEmployeeDeliveryActHtml({
			employee,
			deliveredBy: 'Soporte Técnico'
		})

		expect(html).toContain('Acta de Asignación y Entrega de Equipos')
		expect(html).toContain('PC-001')
		expect(html).toContain('↳ Monitor')
		expect(html).toContain('MON-999')
		expect(html).toContain('Total equipos:</strong> 2')
		expect(html).toContain('Soporte Técnico')
		expect(html).not.toContain('<script>alert(1)</script>')
		expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
	})

	it('genera acta de envío con tracking, ubicaciones, snapshots y escapado HTML', () => {
		const shipment = {
			id: 'ship-1',
			shipmentCode: 'ENV-2026-01',
			trackingNumber: 'TRK-888',
			status: 'Entregado',
			reason: 'Asignación',
			shipmentDate: '2026-12-01T00:00:00.000Z',
			deliveryDate: '2026-12-02T00:00:00.000Z',
			observation: 'Caja sellada & verificada',
			originLocation: { name: 'Almacén Central', address: 'Caracas' },
			destinationLocation: { name: 'Agencia Oeste', address: 'Maracaibo' },
			fromUser: { employee: { name: 'Carlos', lastName: 'Ruiz', userName: 'cruiz' } },
			toEmployee: { name: 'Luisa', lastName: 'Gómez' },
			shipmentDevice: [
				{
					id: 'sd-1',
					shipmentId: 'ship-1',
					deviceId: 'd-1',
					deviceSnapshot: {
						id: 'd-1',
						categoryName: 'Laptop',
						brandName: 'Lenovo',
						modelName: 'ThinkPad T14',
						serial: 'LNV-123',
						activo: 'ACT-500',
						status: 'Operativo',
						computerName: 'LNV-HOST',
						ipAddress: '10.20.30.40',
						memoryRamCapacity: '16',
						hardDriveCapacity: '512 GB'
					}
				}
			]
		} as unknown as ShipmentDto

		const html = buildShipmentDeliveryActHtml({ shipment })

		expect(html).toContain('ENV-2026-01')
		expect(html).toContain('TRK-888')
		expect(html).toContain('Almacén Central')
		expect(html).toContain('Agencia Oeste')
		expect(html).toContain('LNV-123')
		expect(html).toContain('RAM: 16 GB')
		expect(html).toContain('Caja sellada &amp; verificada')
	})
})
