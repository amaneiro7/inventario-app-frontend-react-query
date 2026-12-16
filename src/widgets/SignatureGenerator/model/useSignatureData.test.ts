import { describe, expect, it } from 'vitest'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
import { type EmployeeSignature } from '@/entities/employee/employee/domain/dto/EmployeeSignature.dto'
import { TypeOfSiteOptions } from '@/entities/locations/typeOfSites/domain/entity/TypeOfSiteOptions'
import {
	mapEmployeeDtoToSignature,
	mapSignatureDtoToSignature
} from './useSignatureData'

describe('useSignatureData mappers', () => {
	describe('mapEmployeeDtoToSignature', () => {
		it('retorna estado vacío cuando employee es undefined', () => {
			const result = mapEmployeeDtoToSignature(undefined)
			expect(result).toEqual({
				userName: '',
				name: '',
				lastName: '',
				cargo: '',
				vicepresidencia: '',
				vicepresidenciaEjecutiva: '',
				siteName: '',
				typeOfSite: '',
				numbers: '',
				email: '',
				address: '',
				isNameBold: false,
				hasPhoneNumber: true,
				hasEmail: true
			})
		})

		it('mapea jerarquía VPE/VP, teléfonos formateados, cargo y ubicación del EmployeeDto', () => {
			const mockEmployee = {
				id: 'emp-1',
				userName: 'mfernandez',
				name: 'María',
				lastName: 'Fernández',
				email: 'mfernandez@bnc.com.ve',
				extension: ['02125551234'],
				phone: ['04141234567'],
				cargo: { id: 'c1', name: 'Coordinadora' },
				unidad: {
					id: 'u1',
					name: 'Soporte',
					full_chain: {
						text: 'Directiva / VPE Tecnología / VP Infraestructura',
						levels: ['Directiva', 'VPE Tecnología', 'VP Infraestructura']
					}
				},
				location: {
					id: 'l1',
					name: 'Torre BNC Piso 5',
					typeOfSiteId: TypeOfSiteOptions.ADMINISTRATIVE,
					site: { address: 'Av. Francisco de Miranda, Caracas' }
				}
			} as unknown as EmployeeDto

			const result = mapEmployeeDtoToSignature(mockEmployee)

			expect(result.userName).toBe('mfernandez')
			expect(result.name).toBe('María')
			expect(result.lastName).toBe('Fernández')
			expect(result.cargo).toBe('Coordinadora')
			expect(result.vicepresidenciaEjecutiva).toBe('VPE Tecnología')
			expect(result.vicepresidencia).toBe('VP Infraestructura')
			expect(result.siteName).toBe('Torre BNC Piso 5')
			expect(result.typeOfSite).toBe(TypeOfSiteOptions.ADMINISTRATIVE)
			expect(result.address).toBe('Av. Francisco de Miranda, Caracas')
			expect(result.numbers).toContain('+58 ')
			expect(result.numbers).toContain(' / ')
			expect(result.isNameBold).toBe(true)
			expect(result.hasPhoneNumber).toBe(true)
			expect(result.hasEmail).toBe(true)
		})
	})

	describe('mapSignatureDtoToSignature', () => {
		it('retorna estado vacío cuando dto es undefined', () => {
			const result = mapSignatureDtoToSignature(undefined)
			expect(result.name).toBe('')
			expect(result.isNameBold).toBe(false)
			expect(result.hasPhoneNumber).toBe(true)
			expect(result.hasEmail).toBe(true)
		})

		it('preserva los campos del endpoint público y calcula hasPhoneNumber/hasEmail', () => {
			const dto: EmployeeSignature = {
				userName: 'jdoe',
				name: 'Juan',
				lastName: 'Pérez',
				cargo: 'Analista',
				vicepresidencia: 'VP Operaciones',
				vicepresidenciaEjecutiva: 'VPE Operaciones',
				siteName: 'Agencia 001',
				typeOfSite: TypeOfSiteOptions.AGENCY,
				numbers: '',
				email: 'jdoe@bnc.com.ve',
				address: 'Caracas'
			}

			const result = mapSignatureDtoToSignature(dto)

			expect(result).toEqual({
				...dto,
				isNameBold: false,
				hasPhoneNumber: false,
				hasEmail: true
			})
		})
	})
})
