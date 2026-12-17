import { describe, expect, it } from 'vitest'
import { buildSelectedDevicesCsv, escapeCsvCell } from './exportSelectedDevicesCsv'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'

describe('exportSelectedDevicesCsv', () => {
	describe('escapeCsvCell', () => {
		it('retorna cadena vacía para null o undefined', () => {
			expect(escapeCsvCell(null)).toBe('')
			expect(escapeCsvCell(undefined)).toBe('')
		})

		it('aplica escape RFC-4180 para comas, comillas y saltos de línea', () => {
			expect(escapeCsvCell('Torre, Piso 4')).toBe('"Torre, Piso 4"')
			expect(escapeCsvCell('Modelo "Pro"')).toBe('"Modelo ""Pro"""')
			expect(escapeCsvCell('Línea 1\nLínea 2')).toBe('Línea 1 Línea 2')
		})

		it('neutraliza prefijos de inyección de fórmulas de Excel', () => {
			expect(escapeCsvCell('=SUM(A1:A2)')).toBe("'=SUM(A1:A2)")
			expect(escapeCsvCell('+cmd|calc')).toBe("'+cmd|calc")
			expect(escapeCsvCell('@alert')).toBe("'@alert")
		})
	})

	describe('buildSelectedDevicesCsv', () => {
		it('genera CSV con BOM UTF-8, cabeceras esperadas y tolera campos opcionales faltantes', () => {
			const mockDevice = {
				id: 'dev-1',
				serial: 'SN-100',
				activo: 'ACT-200',
				employee: { userName: 'jdoe' },
				location: { name: 'Sede Principal, Piso 2' },
				category: { name: 'Laptop' },
				brand: { name: 'Lenovo' },
				model: { name: 'ThinkPad "X1"' },
				computer: {
					ipAddress: '10.0.0.15',
					computerName: 'BNC-PC-01',
					operatingSystem: { name: 'Windows 11' }
				},
				observation: '=Formula\nObservación'
			} as unknown as DeviceDto

			const minimalDevice = {
				id: 'dev-2',
				serial: '',
				activo: null,
				employee: null,
				location: null,
				category: null,
				brand: null,
				model: null,
				computer: null,
				observation: null
			} as unknown as DeviceDto

			const csv = buildSelectedDevicesCsv([mockDevice, minimalDevice])
			expect(csv.startsWith('\uFEFF')).toBe(true)

			const lines = csv.slice(1).split('\r\n')
			expect(lines).toHaveLength(3)
			expect(lines[0]).toBe(
				'Usuario,Ubicación,Dirección IP,Serial,Activo,Categoría,Marca,Modelo,Nombre de Equipo,Sistema Operativo,Observaciones'
			)
			expect(lines[1]).toBe(
				'jdoe,"Sede Principal, Piso 2",10.0.0.15,SN-100,ACT-200,Laptop,Lenovo,"ThinkPad ""X1""",BNC-PC-01,Windows 11,\'=Formula Observación'
			)
			expect(lines[2]).toBe(',,,,,,,,,,')
		})
	})
})
