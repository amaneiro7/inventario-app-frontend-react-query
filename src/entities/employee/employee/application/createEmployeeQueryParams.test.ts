import { describe, expect, it } from 'vitest'
import { Operator } from '@/entities/shared/domain/criteria/FilterOperators'
import { OrderTypes } from '@/entities/shared/domain/criteria/OrderType'
import { createEmployeeParams } from './createEmployeeQueryParams'

describe('createEmployeeParams', () => {
	it('aplica operadores OR para userName/name/lastName, CONTAINS para email y EQUAL para el resto', async () => {
		const qs = await createEmployeeParams({
			userName: 'aperez',
			name: 'Ana',
			email: 'aperez@bnc',
			cedula: '12345678',
			unidadId: 'u-1',
			isStillWorking: true
		})

		const decoded = decodeURIComponent(qs)
		expect(decoded).toContain('filters[0][field]=userName')
		expect(decoded).toContain(`filters[0][operator]=${Operator.OR}`)
		expect(decoded).toContain('filters[1][field]=name')
		expect(decoded).toContain(`filters[1][operator]=${Operator.OR}`)
		expect(decoded).toContain('filters[2][field]=email')
		expect(decoded).toContain(`filters[2][operator]=${Operator.CONTAINS}`)
		expect(decoded).toContain('filters[3][field]=cedula')
		expect(decoded).toContain(`filters[3][operator]=${Operator.EQUAL}`)
		expect(decoded).toContain('filters[4][field]=unidadId')
		expect(decoded).toContain(`filters[4][operator]=${Operator.EQUAL}`)
		expect(decoded).toContain('filters[5][field]=isStillWorking')
		expect(decoded).toContain(`filters[5][operator]=${Operator.EQUAL}`)
	})

	it('omite filtros vacíos o undefined e incluye paginación y ordenamiento', async () => {
		const qs = await createEmployeeParams({
			userName: '',
			lastName: undefined,
			cargoId: 'c-2',
			pageNumber: 3,
			pageSize: 50,
			orderBy: 'userName',
			orderType: OrderTypes.ASC
		})

		const decoded = decodeURIComponent(qs)
		expect(decoded).not.toContain('lastName')
		expect(decoded).not.toContain('filters[0][field]=userName')
		expect(decoded).toContain('filters[0][field]=cargoId')
		expect(decoded).toContain('filters[0][value]=c-2')
		expect(decoded).toContain('pageNumber=3')
		expect(decoded).toContain('pageSize=50')
		expect(decoded).toContain('orderBy=userName')
		expect(decoded).toContain('orderType=asc')
	})
})
