import { describe, expect, it } from 'vitest'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
import {
	buildInstallationControlHtml,
	mapEmployeeToInstallationControlData
} from '@/features/delivery-act/model/buildInstallationControlHtml'
import { buildAssetTransferHtml, mapDeviceToAssetTransferItem } from './buildAssetTransferHtml'
import {
	buildCapacityAnalysisHtml,
	mapDeviceToCurrentHardware,
	mapEmployeeToCapacityAnalysisPatch
} from './buildCapacityAnalysisHtml'

describe('supportFormatsHtml', () => {
	it('mapea unidades sin doble GB y permite filtrar equipos incluidos en Control de Instalación', () => {
		const employee = {
			id: 'emp-1',
			userName: 'wlopez',
			name: 'Wendy',
			lastName: 'Lopez',
			cedula: 17088732,
			extension: ['7415'],
			unidad: { name: 'CAI', full_chain: null },
			devices: [
				{
					id: 'dev-1',
					serial: 'R9WHD38',
					activo: '223046',
					category: { name: 'PORTATIL' },
					brand: { name: 'LENOVO' },
					model: { name: 'E49' },
					computer: {
						computerName: 'CAI-L-WELOPEZ',
						memoryRamCapacity: '6 GB',
						hardDriveCapacity: { name: '500 GB' },
						hardDriveType: { name: 'SDD' },
						operatingSystem: { name: 'Windows 10 PRO' },
						processor: { name: 'I3-3110M 2.40 Ghz' }
					}
				},
				{
					id: 'dev-2',
					serial: 'MON-02',
					activo: '223047',
					category: { name: 'MONITOR' },
					brand: { name: 'DELL' },
					model: { name: 'P22' }
				}
			]
		} as unknown as EmployeeDto

		const mapped = mapEmployeeToInstallationControlData({
			employee,
			deliveredBy: 'Andres Maneiro',
			includedDeviceIds: ['dev-1']
		})

		expect(mapped.equipos).toHaveLength(1)
		expect(mapped.datosEquipo.memoriaRam).toBe('6 GB')
		expect(mapped.datosEquipo.capacidadDd).toBe('500 GB SDD')

		const html = buildInstallationControlHtml(mapped)
		expect(html).toContain('17.088.732')
		expect(html).toContain('R9WHD38')
		expect(html).not.toContain('MON-02')
		expect(html).toContain('Andres Maneiro')
		expect(html).toContain('<link rel="stylesheet"')
		expect(html).not.toContain('<style')
		expect(html).not.toMatch(/\sstyle=/)
	})

	it('genera Traslado de Activos con filas rellenadas a 18, datos de transporte y escapado HTML', () => {
		const html = buildAssetTransferHtml({
			fecha: '31/10/2023',
			centroCostoEnvia: { codigo: 'Soporte Tecnico', nombre: 'Andres Maneiro' },
			centroCostoRecibe: { codigo: 'AG-01', nombre: 'Agencia Este' },
			observacionesTraslado: 'Jornada <img src=x onerror=alert(1)>',
			transporte: {
				ciResponsable: 'V-11222333',
				nombreResponsable: 'Pedro Perez',
				fechaHoraRecepcion: '31/10/2023 09:00',
				nombreTransporte: 'Transporte Interno',
				fechaHoraEntrega: '31/10/2023 14:00'
			},
			items: [
				{
					numeroInventario: '00000001',
					descripcion: 'Laptop',
					marca: 'Lenovo',
					modelo: 'L412',
					serial: 'LR7K2A9'
				},
				{
					numeroInventario: '00000008',
					descripcion: '3 teclados',
					marca: '',
					modelo: '',
					serial: ''
				}
			],
			responsableEnvia: { nombre: 'Andres Maneiro', ci: '18.647.881' },
			responsableRecibe: { nombre: 'Maria Gomez', ci: '20.111.222' },
			responsableTransporte: { nombre: 'Pedro Perez', ci: '11.222.333' }
		})

		expect(html).toContain('TRASLADO DE ACTIVOS')
		expect(html).toContain('<span>31</span>')
		expect(html).toContain('<span>10</span>')
		expect(html).toContain('<span>2023</span>')
		expect(html).toContain('LR7K2A9')
		expect(html).toContain('3 teclados')
		expect(html).toContain('Transporte Interno')
		expect(html).toContain('Original: Dependencia que Envía')
		expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;')

		const tbodyMatch = html.match(
			/<table class="items-table">[\s\S]*?<tbody>([\s\S]*?)<\/tbody>/
		)
		const rowCount = tbodyMatch?.[1].match(/<tr>/g)?.length ?? 0
		expect(rowCount).toBe(18)
		expect(html).toContain('<link rel="stylesheet"')
		expect(html).not.toContain('<style')
		expect(html).not.toMatch(/\sstyle=/)
	})

	it('genera Informe de Análisis de Capacidad con checkboxes, hardware, nota institucional y escapado HTML', () => {
		const html = buildCapacityAnalysisHtml({
			usuarioNombre: 'Carlos <script>bad()</script>',
			usuarioUnidad: 'Vicepresidencia de Canal POS.',
			tipoSolicitud: {
				aumentoRam: true,
				solicitudComputador: false,
				otrosDispositivos: true,
				otrosEspecificar: 'Disco SSD'
			},
			descripcionSolicitud: 'Ampliación de memoria',
			justificacionSolicitud: 'Lentitud en aplicaciones corporativas',
			equipoActual: {
				modelo: '6000',
				memoriaRam: '2 GB',
				procesador: 'Core 2 duo 2.93 GHz.',
				discoDuro: '320 GB',
				sistemaOperativo: 'Windows 7',
				softwareInstalado: 'Adobe, Paquete Office 2010'
			},
			recomendacion: 'Se requiere migrar el equipo.',
			responsableNombre: 'Andres Maneiro',
			responsableCargo: 'Especialista de Soporte Técnico'
		})

		expect(html).toContain('Vicepresidencia Arquitectura y Contingencia')
		expect(html).toContain('INFORME DE: Análisis de Capacidad')
		expect(html).toContain('Vicepresidencia de Canal POS.')
		expect(html).toContain('chk-checked')
		expect(html).toContain('Disco SSD')
		expect(html).toContain('Windows 7, Adobe, Paquete Office 2010')
		expect(html).toContain('Especialista de Soporte Técnico')
		expect(html).toContain('notificar al coordinador o al gerente de soporte')
		expect(html).not.toContain('<script>bad()</script>')
		expect(html).toContain('&lt;script&gt;bad()&lt;/script&gt;')
		expect(html).toContain('<link rel="stylesheet"')
		expect(html).not.toContain('<style')
		expect(html).not.toMatch(/\sstyle=/)
	})

	it('mapea un dispositivo a ítem de traslado usando activo o correlativo con padding', () => {
		const withActivo = {
			activo: '223046',
			category: { name: 'Laptop' },
			brand: { name: 'Lenovo' },
			model: { name: 'L14' },
			serial: 'SN-123'
		} as unknown as DeviceDto

		expect(mapDeviceToAssetTransferItem(withActivo, 0)).toEqual({
			numeroInventario: '223046',
			descripcion: 'Laptop',
			marca: 'Lenovo',
			modelo: 'L14',
			serial: 'SN-123'
		})

		const withoutActivo = { ...withActivo, activo: '' } as unknown as DeviceDto
		expect(mapDeviceToAssetTransferItem(withoutActivo, 3).numeroInventario).toBe('00000004')
	})

	it('mapea hardware de equipo y datos de empleado para Análisis de Capacidad', () => {
		const primaryDevice = {
			model: { name: 'OptiPlex 7010' },
			computer: {
				memoryRamCapacity: '16 GB',
				processor: { name: 'i5-13500' },
				hardDriveCapacity: { name: '512 GB' },
				hardDriveType: { name: 'NVMe' },
				operatingSystem: { name: 'Windows 11 Pro' }
			}
		} as unknown as DeviceDto

		expect(mapDeviceToCurrentHardware(primaryDevice)).toEqual({
			modelo: 'OptiPlex 7010',
			memoriaRam: '16 GB',
			procesador: 'i5-13500',
			discoDuro: '512 GB NVMe',
			sistemaOperativo: 'Windows 11 Pro'
		})

		const employee = {
			name: 'Ana',
			lastName: 'Perez',
			userName: 'aperez',
			unidad: { name: 'Soporte Técnico' },
			devices: [{ model: { name: 'Monitor Dell' } }, primaryDevice]
		} as unknown as EmployeeDto

		expect(mapEmployeeToCapacityAnalysisPatch(employee)).toEqual({
			usuarioNombre: 'Ana Perez',
			usuarioUnidad: 'Soporte Técnico',
			equipoActual: {
				modelo: 'OptiPlex 7010',
				memoriaRam: '16 GB',
				procesador: 'i5-13500',
				discoDuro: '512 GB NVMe',
				sistemaOperativo: 'Windows 11 Pro'
			}
		})
	})
})
