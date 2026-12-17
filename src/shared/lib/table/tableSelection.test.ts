import { describe, expect, it } from 'vitest'
import {
	getPageSelectionState,
	toggleSelectionItem,
	toggleSelectionPage
} from './tableSelection'

interface RowItem {
	id: string
	name: string
}

describe('tableSelection helpers', () => {
	const page1: RowItem[] = [
		{ id: '1', name: 'PC-1' },
		{ id: '2', name: 'PC-2' }
	]
	const page2: RowItem[] = [{ id: '3', name: 'PC-3' }]

	describe('toggleSelectionItem', () => {
		it('agrega un elemento nuevo y lo remueve al volver a alternarlo', () => {
			const initial = new Map<string, RowItem>()
			const added = toggleSelectionItem(initial, page1[0])
			expect(added.size).toBe(1)
			expect(added.get('1')).toEqual(page1[0])

			const removed = toggleSelectionItem(added, page1[0])
			expect(removed.size).toBe(0)
		})
	})

	describe('toggleSelectionPage', () => {
		it('selecciona toda la página cuando estaba vacía o parcialmente seleccionada', () => {
			const partial = new Map<string, RowItem>([[page1[0].id, page1[0]]])
			const allSelected = toggleSelectionPage(partial, page1)

			expect(allSelected.size).toBe(2)
			expect(allSelected.has('1')).toBe(true)
			expect(allSelected.has('2')).toBe(true)
		})

		it('deselecciona únicamente la página actual preservando selecciones de otras páginas', () => {
			const acrossPages = new Map<string, RowItem>([
				[page1[0].id, page1[0]],
				[page1[1].id, page1[1]],
				[page2[0].id, page2[0]]
			])

			const result = toggleSelectionPage(acrossPages, page1)
			expect(result.size).toBe(1)
			expect(result.has('3')).toBe(true)
			expect(result.has('1')).toBe(false)
			expect(result.has('2')).toBe(false)
		})

		it('no modifica el mapa cuando la página está vacía', () => {
			const current = new Map<string, RowItem>([[page2[0].id, page2[0]]])
			const result = toggleSelectionPage(current, [])
			expect(result.size).toBe(1)
			expect(result.has('3')).toBe(true)
		})
	})

	describe('getPageSelectionState', () => {
		it('calcula correctamente estados vacío, parcial y completo', () => {
			expect(getPageSelectionState(new Map(), [])).toEqual({
				allOnPageSelected: false,
				someOnPageSelected: false,
				selectedOnPageCount: 0
			})

			const partial = new Map<string, RowItem>([[page1[0].id, page1[0]]])
			expect(getPageSelectionState(partial, ['1', '2'])).toEqual({
				allOnPageSelected: false,
				someOnPageSelected: true,
				selectedOnPageCount: 1
			})

			const complete = new Map<string, RowItem>([
				[page1[0].id, page1[0]],
				[page1[1].id, page1[1]]
			])
			expect(getPageSelectionState(complete, ['1', '2'])).toEqual({
				allOnPageSelected: true,
				someOnPageSelected: true,
				selectedOnPageCount: 2
			})
		})
	})
})
