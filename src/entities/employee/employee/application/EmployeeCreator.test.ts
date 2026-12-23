import { describe, expect, it, vi } from 'vitest'
import { EmployeeTypes } from '../domain/value-object/EmployeeType'
import { Nationalities } from '../domain/value-object/EmployeeNationality'
import { type EventManager } from '@/entities/shared/domain/Observer/EventManager'
import { type EmployeeSaveRepository } from '../domain/repository/EmployeeSaveRepository'
import { EmployeeCreator } from './EmployeeCreator'

describe('EmployeeCreator', () => {
	const baseParams = {
		userName: 'jdoe',
		type: EmployeeTypes.REGULAR,
		name: 'Juan',
		lastName: 'Pérez',
		email: 'jdoe@bnc.com',
		isStillWorking: true,
		employeeCode: 1024,
		nationality: Nationalities.V,
		cedula: 12345678,
		locationId: '11111111-1111-4111-8111-111111111111',
		unidadId: '22222222-2222-4222-8222-222222222222',
		cargoId: '33333333-3333-4333-8333-333333333333',
		extension: [],
		phone: ['04141234567']
	}

	it('omite version al crear e incluye version al actualizar', async () => {
		const save = vi.fn().mockResolvedValue({ message: 'Creado' })
		const update = vi.fn().mockResolvedValue({ message: 'Actualizado' })
		const repository: EmployeeSaveRepository = { save, update }
		const events: EventManager = { notify: vi.fn() } as unknown as EventManager
		const creator = new EmployeeCreator(repository, events)

		await creator.create(baseParams)
		expect(save).toHaveBeenCalledTimes(1)
		expect(save.mock.calls[0][0].payload).not.toHaveProperty('version')

		const employeeId = '44444444-4444-4444-8444-444444444444'
		await creator.create({
			...baseParams,
			id: employeeId,
			version: 2
		})

		expect(update).toHaveBeenCalledWith(
			expect.objectContaining({
				id: employeeId,
				payload: expect.objectContaining({ version: 2 })
			})
		)
	})
})
