import { describe, expect, it } from 'vitest'
import { CACHE_CLEAR_CATALOG, CACHE_CLEAR_GROUP_ORDER } from './cacheCatalog'

describe('CACHE_CLEAR_CATALOG', () => {
	it('contiene claves y patrones únicos y la entrada global *', () => {
		const keys = CACHE_CLEAR_CATALOG.map(item => item.key)
		const patterns = CACHE_CLEAR_CATALOG.map(item => item.pattern)

		expect(new Set(keys).size).toBe(keys.length)
		expect(new Set(patterns).size).toBe(patterns.length)
		expect(CACHE_CLEAR_CATALOG.find(item => item.key === 'all')?.pattern).toBe('*')
		for (const item of CACHE_CLEAR_CATALOG) {
			expect(CACHE_CLEAR_GROUP_ORDER).toContain(item.group)
		}
	})
})
