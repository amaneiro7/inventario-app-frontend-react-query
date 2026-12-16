import { describe, expect, it } from 'vitest'
import { MainCategoryOptions } from '@/entities/mainCategory/domain/entity/MainCategoryOptions'
import { Operator } from '@/entities/shared/domain/criteria/FilterOperators'
import { OrderTypes } from '@/entities/shared/domain/criteria/OrderType'
import { createDeviceQueryParams } from './createDeviceQueryParams'

describe('createDeviceQueryParams', () => {
	it('aplica el filtro de mainCategoryId correspondiente a defaultQuery', async () => {
		const computerQuery = await createDeviceQueryParams({ defaultQuery: 'computer' })
		const monitorQuery = await createDeviceQueryParams({ defaultQuery: 'monitor' })
		const printerQuery = await createDeviceQueryParams({ defaultQuery: 'printer' })

		expect(decodeURIComponent(computerQuery)).toContain(
			`filters[0][field]=mainCategoryId`
		)
		expect(decodeURIComponent(computerQuery)).toContain(
			`filters[0][value]=${MainCategoryOptions.COMPUTER}`
		)
		expect(decodeURIComponent(monitorQuery)).toContain(
			`filters[0][value]=${MainCategoryOptions.SCREENS}`
		)
		expect(decodeURIComponent(printerQuery)).toContain(
			`filters[0][value]=${MainCategoryOptions.PRINTERS}`
		)
	})

	it('usa operador CONTAINS para los campos indicados en fieldsToContain y omite vacíos', async () => {
		const qs = await createDeviceQueryParams(
			{
				serial: 'ABC123',
				activo: '',
				brandId: undefined
			},
			['serial']
		)

		const decoded = decodeURIComponent(qs)
		expect(decoded).toContain('filters[0][field]=serial')
		expect(decoded).toContain(`filters[0][operator]=${Operator.CONTAINS}`)
		expect(decoded).toContain('filters[0][value]=ABC123')
		expect(decoded).not.toContain('activo')
		expect(decoded).not.toContain('brandId')
	})

	it('aplica operadores dinámicos y parámetros de ordenamiento y paginación', async () => {
		const qs = await createDeviceQueryParams({
			memoryRamCapacity: '16',
			memoryRamCapacityOperator: Operator.GREATER_THAN_OR_EQUAL,
			orderBy: 'serial',
			orderType: OrderTypes.DESC,
			pageSize: 25,
			pageNumber: 2
		})

		const decoded = decodeURIComponent(qs)
		expect(decoded).toContain('filters[0][field]=memoryRamCapacity')
		expect(decoded).toContain(`filters[0][operator]=${Operator.GREATER_THAN_OR_EQUAL}`)
		expect(decoded).toContain('filters[0][value]=16')
		expect(decoded).toContain('orderBy=serial')
		expect(decoded).toContain('orderType=desc')
		expect(decoded).toContain('pageSize=25')
		expect(decoded).toContain('pageNumber=2')
	})
})
