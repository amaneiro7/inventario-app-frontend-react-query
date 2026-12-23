import { describe, expect, it } from 'vitest'
import { Criteria } from './Criteria'
import { Filters } from './Filters'
import { Operator } from './FilterOperators'

describe('Filters & Criteria sanitization', () => {
	it('ignora valores función, nulos, vacíos o claves de acciones de hook al construir Criteria', () => {
		const filters = Filters.fromValues([
			{ field: 'serial', operator: Operator.CONTAINS, value: 'ABC' },
			{ field: 'active', operator: Operator.EQUAL, value: false },
			{ field: 'count', operator: Operator.EQUAL, value: 0 },
			{
				field: 'applySavedFilters',
				operator: Operator.EQUAL,
				value: (() => {}) as unknown as string
			},
			{
				field: 'customHandler',
				operator: Operator.EQUAL,
				value: (() => {}) as unknown as string
			},
			{ field: 'emptyField', operator: Operator.EQUAL, value: '' }
		])

		expect(filters.value).toHaveLength(3)
		expect(filters.value.map(item => item.toPrimitives().field)).toEqual([
			'serial',
			'active',
			'count'
		])

		const query = Criteria.fromValues([
			{ field: 'serial', operator: Operator.CONTAINS, value: 'ABC' },
			{
				field: 'applySavedFilters',
				operator: Operator.EQUAL,
				value: (() => {}) as unknown as string
			}
		])
		const built = query.buildQuery(query)
		expect(built).toContain('filters[0][field]=serial')
		expect(built).not.toContain('applySavedFilters')
	})
})
