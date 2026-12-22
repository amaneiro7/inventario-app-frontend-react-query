import { describe, expect, it } from 'vitest'
import { formatDisplayValue } from './formatDisplayValue'

describe('formatDisplayValue', () => {
	it('formatea valores nulos, indefinidos y vacíos como Sin asignar', () => {
		expect(formatDisplayValue(null)).toBe('Sin asignar')
		expect(formatDisplayValue(undefined)).toBe('Sin asignar')
		expect(formatDisplayValue('')).toBe('Sin asignar')
		expect(formatDisplayValue([])).toBe('Sin asignar')
	})

	it('formatea arreglos de nombres separados por coma', () => {
		expect(formatDisplayValue(['Laptops', 'Monitores'])).toBe('Laptops, Monitores')
	})

	it('formatea booleanos, números y objetos sin [object Object]', () => {
		expect(formatDisplayValue(true)).toBe('Sí')
		expect(formatDisplayValue(false)).toBe('No')
		expect(formatDisplayValue(0)).toBe('0')
		expect(formatDisplayValue({ name: 'ERP', active: true })).toBe('{"name":"ERP","active":true}')
	})
})
