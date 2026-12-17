import { describe, expect, it } from 'vitest'
import {
	clampColumnWidth,
	DEFAULT_MAX_COLUMN_WIDTH,
	DEFAULT_MIN_COLUMN_WIDTH,
	hasCustomColumnWidths,
	mergeStoredColumnWidths
} from './columnResize'

describe('columnResize helpers', () => {
	const defaults = {
		serial: 140,
		model: 210
	}

	describe('clampColumnWidth', () => {
		it('redondea y limita el ancho al rango permitido', () => {
			expect(clampColumnWidth(150.6)).toBe(151)
			expect(clampColumnWidth(20)).toBe(DEFAULT_MIN_COLUMN_WIDTH)
			expect(clampColumnWidth(999)).toBe(DEFAULT_MAX_COLUMN_WIDTH)
			expect(clampColumnWidth(100, 80, 300)).toBe(100)
		})

		it('retorna el ancho mínimo si recibe un valor no finito', () => {
			expect(clampColumnWidth(Number.NaN)).toBe(DEFAULT_MIN_COLUMN_WIDTH)
			expect(clampColumnWidth(Number.POSITIVE_INFINITY, 90, 400)).toBe(90)
		})
	})

	describe('mergeStoredColumnWidths', () => {
		it('mantiene los valores por defecto si el dato guardado es inválido', () => {
			expect(mergeStoredColumnWidths(defaults, null)).toEqual(defaults)
			expect(mergeStoredColumnWidths(defaults, 'corrupto')).toEqual(defaults)
			expect(mergeStoredColumnWidths(defaults, [120, 200])).toEqual(defaults)
		})

		it('combina claves válidas aplicando límites e ignora claves desconocidas o inválidas', () => {
			const merged = mergeStoredColumnWidths(defaults, {
				serial: 30,
				model: 320.4,
				extraColumn: 500,
				broken: '200'
			})

			expect(merged).toEqual({
				serial: DEFAULT_MIN_COLUMN_WIDTH,
				model: 320
			})
		})
	})

	describe('hasCustomColumnWidths', () => {
		it('detecta correctamente si alguna columna fue modificada', () => {
			expect(hasCustomColumnWidths({ serial: 140, model: 210 }, defaults)).toBe(false)
			expect(hasCustomColumnWidths({ serial: 180, model: 210 }, defaults)).toBe(true)
		})
	})
})
