import { describe, expect, it } from 'vitest'
import { CategoryOptions } from '@/entities/category/domain/entity/CategoryOptions'
import { MainCategoryOptions } from '@/entities/mainCategory/domain/entity/MainCategoryOptions'
import {
	filterAllowedCategories,
	filterAllowedMainCategories,
	isCategoryAllowed,
	isDeviceListRouteAllowed,
	isMainCategoryAllowed
} from './allowedCategories'

describe('allowedCategories ABAC helpers', () => {
	it('permite todas las categorías y rutas cuando allowedCategoryIds es null o undefined', () => {
		expect(isCategoryAllowed(CategoryOptions.COMPUTER, null)).toBe(true)
		expect(isMainCategoryAllowed(MainCategoryOptions.PRINTERS, null)).toBe(true)
		expect(isDeviceListRouteAllowed('/list/printer', undefined)).toBe(true)
	})

	it('filtra categorías, categorías principales y rutas de dispositivos cuando allowedCategoryIds es un array', () => {
		const allowed = [CategoryOptions.LAPTOP, CategoryOptions.MONITOR]

		expect(isCategoryAllowed(CategoryOptions.LAPTOP, allowed)).toBe(true)
		expect(isCategoryAllowed(CategoryOptions.LASERPRINTER, allowed)).toBe(false)

		const categories = [
			{ id: CategoryOptions.COMPUTER, name: 'Computadora' },
			{ id: CategoryOptions.LAPTOP, name: 'Laptop' },
			{ id: CategoryOptions.MONITOR, name: 'Monitor' },
			{ id: CategoryOptions.LASERPRINTER, name: 'Impresora Láser' }
		]
		expect(filterAllowedCategories(categories, allowed).map(c => c.id)).toEqual([
			CategoryOptions.LAPTOP,
			CategoryOptions.MONITOR
		])

		const mainCategories = [
			{ id: MainCategoryOptions.COMPUTER, name: 'Computación' },
			{ id: MainCategoryOptions.SCREENS, name: 'Monitores' },
			{ id: MainCategoryOptions.PRINTERS, name: 'Impresoras' }
		]
		expect(filterAllowedMainCategories(mainCategories, allowed).map(m => m.id)).toEqual([
			MainCategoryOptions.COMPUTER,
			MainCategoryOptions.SCREENS
		])

		expect(isDeviceListRouteAllowed('/list/computer', allowed)).toBe(true)
		expect(isDeviceListRouteAllowed('/list/monitor', allowed)).toBe(true)
		expect(isDeviceListRouteAllowed('/list/printer', allowed)).toBe(false)
		expect(isDeviceListRouteAllowed('/list/parts', allowed)).toBe(false)
		expect(isDeviceListRouteAllowed('/list/model', allowed)).toBe(true)
	})
})
