import { describe, expect, it } from 'vitest'
import { buildCsvFromRows, escapeCsvCell } from './exportToCsv'

describe('exportToCsv', () => {
	it('escapa comillas, saltos de línea y prefijos de inyección de fórmulas', () => {
		expect(escapeCsvCell(null)).toBe('')
		expect(escapeCsvCell('=CMD()')).toBe("'=CMD()")
		expect(escapeCsvCell('+1234')).toBe("'+1234")
		expect(escapeCsvCell('Texto, con "comillas"\nlinea 2')).toBe(
			'"Texto, con ""comillas"" linea 2"'
		)
	})

	it('genera CSV UTF-8 con BOM y encabezados personalizados', () => {
		const rows = [
			{ code: 'ENV-01', origin: 'Caracas', count: 3 },
			{ code: 'ENV-02', origin: '=VAL', count: 5 }
		]

		const csv = buildCsvFromRows(rows, [
			{ header: 'Código', getValue: row => row.code },
			{ header: 'Origen', getValue: row => row.origin },
			{ header: 'Cantidad', getValue: row => row.count }
		])

		expect(csv.startsWith('\uFEFF')).toBe(true)
		expect(csv).toContain('Código,Origen,Cantidad')
		expect(csv).toContain("ENV-02,'=VAL,5")
	})
})
