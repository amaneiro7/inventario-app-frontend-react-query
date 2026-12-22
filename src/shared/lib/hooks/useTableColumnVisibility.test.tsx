import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { useTableColumnVisibility } from './useTableColumnVisibility'

describe('useTableColumnVisibility', () => {
	const columns = [
		{ id: 'serial', label: 'Serial', alwaysVisible: true },
		{ id: 'brandId', label: 'Marca' },
		{ id: 'observation', label: 'Observaciones' }
	] as const

	beforeEach(() => {
		localStorage.clear()
	})

	it('oculta y restaura columnas opcionales respetando las columnas fijas', () => {
		const { result } = renderHook(() =>
			useTableColumnVisibility({ storageKey: 'test-table', columns })
		)

		expect(result.current.isColumnVisible('serial')).toBe(true)
		expect(result.current.isColumnVisible('brandId')).toBe(true)
		expect(result.current.hiddenCount).toBe(0)

		act(() => {
			result.current.toggleColumn('serial')
			result.current.toggleColumn('brandId')
		})

		expect(result.current.isColumnVisible('serial')).toBe(true)
		expect(result.current.isColumnVisible('brandId')).toBe(false)
		expect(result.current.hiddenCount).toBe(1)

		act(() => {
			result.current.resetColumns()
		})

		expect(result.current.isColumnVisible('brandId')).toBe(true)
		expect(result.current.hiddenCount).toBe(0)
	})
})
