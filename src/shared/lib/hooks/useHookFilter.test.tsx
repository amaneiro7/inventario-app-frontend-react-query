// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react'
import { MemoryRouter, useSearchParams } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { useGenericFilter } from './useHookFilter'

interface TestFilters {
	serial?: string
	categoryId?: string
	orderBy?: string
	orderType?: string
}

const createWrapper =
	(initialEntry = '/list/computer') =>
	({ children }: { children: React.ReactNode }) => (
		<MemoryRouter initialEntries={[initialEntry]}>{children}</MemoryRouter>
	)

describe('useGenericFilter', () => {
	it('actualiza el query param de búsqueda y limpia pageNumber en una sola operación', () => {
		const { result } = renderHook(
			() =>
				useGenericFilter<TestFilters>({
					defaultPageSize: 25,
					filterKeys: ['serial', 'categoryId', 'orderBy', 'orderType']
				}),
			{ wrapper: createWrapper('/list/computer?pageNumber=3') }
		)

		expect(result.current.pageNumber).toBe(3)

		act(() => {
			result.current.handleChange('serial', 'ABC123')
		})

		expect(result.current.serial).toBe('ABC123')
		expect(result.current.pageNumber).toBeUndefined()
	})

	it('actualiza pageSize y reinicia pageNumber a 1 atómicamente', () => {
		const { result } = renderHook(
			() =>
				useGenericFilter<TestFilters>({
					defaultPageSize: 25,
					filterKeys: ['serial']
				}),
			{ wrapper: createWrapper('/list/computer?serial=XYZ&pageNumber=4') }
		)

		act(() => {
			result.current.handlePageSize(50)
		})

		expect(result.current.pageSize).toBe(50)
		expect(result.current.pageNumber).toBe(1)
		expect(result.current.serial).toBe('XYZ')
	})

	it('elimina el query param cuando el valor está vacío y limpia todos los filtros', () => {
		const { result } = renderHook(
			() =>
				useGenericFilter<TestFilters>({
					defaultPageSize: 25,
					filterKeys: ['serial', 'categoryId']
				}),
			{ wrapper: createWrapper('/list/computer?serial=ABC&categoryId=1') }
		)

		act(() => {
			result.current.handleChange('serial', '')
		})

		expect(result.current.serial).toBeNull()
		expect(result.current.categoryId).toBe('1')

		act(() => {
			result.current.cleanFilters()
		})

		expect(result.current.categoryId).toBeNull()
	})

	it('expone query limpio con solo filtros y paginación sin funciones ni handlers', () => {
		const { result } = renderHook(
			() =>
				useGenericFilter<TestFilters>({
					defaultPageSize: 25,
					filterKeys: ['serial', 'categoryId']
				}),
			{ wrapper: createWrapper('/list/computer?serial=DEL-1&pageNumber=2') }
		)

		expect(result.current.query).toEqual({
			serial: 'DEL-1',
			categoryId: null,
			pageSize: 25,
			pageNumber: 2
		})
		expect(Object.values(result.current.query).some(v => typeof v === 'function')).toBe(false)
	})

	it('preserva ?tab= al ejecutar cleanFilters', () => {
		const { result } = renderHook(
			() => {
				const filter = useGenericFilter<TestFilters>({
					defaultPageSize: 25,
					filterKeys: ['serial', 'categoryId']
				})
				const [searchParams] = useSearchParams()
				return { filter, searchParams }
			},
			{ wrapper: createWrapper('/list/access-control?tab=groups&serial=ABC&pageNumber=3') }
		)

		act(() => {
			result.current.filter.cleanFilters()
		})

		expect(result.current.searchParams.get('tab')).toBe('groups')
		expect(result.current.searchParams.get('serial')).toBeNull()
		expect(result.current.searchParams.get('pageNumber')).toBeNull()
	})

	it('preserva ?tab= y pageSize al aplicar filtros guardados', () => {
		const { result } = renderHook(
			() => {
				const filter = useGenericFilter<TestFilters>({
					defaultPageSize: 25,
					filterKeys: ['serial', 'categoryId']
				})
				const [searchParams] = useSearchParams()
				return { filter, searchParams }
			},
			{ wrapper: createWrapper('/list/catalogs?tab=brand&pageSize=50&serial=OLD') }
		)

		act(() => {
			result.current.filter.applySavedFilters({ categoryId: '2' })
		})

		expect(result.current.searchParams.get('tab')).toBe('brand')
		expect(result.current.searchParams.get('pageSize')).toBe('50')
		expect(result.current.searchParams.get('categoryId')).toBe('2')
		expect(result.current.searchParams.get('serial')).toBeNull()
	})
})
