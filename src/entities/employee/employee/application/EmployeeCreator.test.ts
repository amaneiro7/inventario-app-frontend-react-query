import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type EmployeeRepository } from '../domain/repository/EmployeeRepository'
import { Nationalities } from '../domain/value-object/EmployeeNationality'
import { EmployeeTypes } from '../domain/value-object/EmployeeType'
import { EmployeeCreator } from './EmployeeCreator'

function createMockRepository(overrides: Partial<EmployeeRepository> = {}): EmployeeRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Creado' }),
		update: vi.fn().mockResolvedValue({ message: 'Actualizado' }),
		download: vi.fn(),
		get: vi.fn(),
		...overrides
	}
}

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
		const repository = createMockRepository()
		const creator = new EmployeeCreator(repository)

		await creator.create(baseParams)
		expect(repository.save).toHaveBeenCalledTimes(1)
		expect(
			(repository.save as ReturnType<typeof vi.fn>).mock.calls[0][0].payload
		).not.toHaveProperty('version')

		const employeeId = '44444444-4444-4444-8444-444444444444'
		await creator.create({
			...baseParams,
			id: employeeId,
			version: 2
		})

		expect(repository.update).toHaveBeenCalledWith(
			expect.objectContaining({
				id: employeeId,
				payload: expect.objectContaining({ version: 2 })
			})
		)
	})

	it('preserva ConflictError (409) y ForbiddenError (403 campos inmutables)', async () => {
		const conflictCreator = new EmployeeCreator(
			createMockRepository({
				update: vi.fn().mockRejectedValue(new ConflictError('Conflicto 409'))
			})
		)
		await expect(
			conflictCreator.create({
				...baseParams,
				id: '44444444-4444-4444-8444-444444444444',
				version: 1
			})
		).rejects.toBeInstanceOf(ConflictError)

		const forbiddenCreator = new EmployeeCreator(
			createMockRepository({
				update: vi
					.fn()
					.mockRejectedValue(new ForbiddenError('Campos inmutables restringidos'))
			})
		)
		await expect(
			forbiddenCreator.create({
				...baseParams,
				id: '44444444-4444-4444-8444-444444444444',
				version: 1
			})
		).rejects.toBeInstanceOf(ForbiddenError)
	})
})
