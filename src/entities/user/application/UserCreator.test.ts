import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type UserRepository } from '../domain/repository/UserRepository'
import { UserCreator } from './UserCreator'

const VALID_ID = '11111111-1111-4111-8111-111111111111'
const EMPLOYEE_ID = '22222222-2222-4222-8222-222222222222'

function createMockRepository(overrides: Partial<UserRepository> = {}): UserRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Usuario creado' }),
		update: vi.fn().mockResolvedValue({ message: 'Usuario actualizado' }),
		...overrides
	}
}

describe('UserCreator', () => {
	const baseParams = {
		employeeId: EMPLOYEE_ID,
		roleId: '1'
	}

	it('crea y actualiza un usuario delegando en el repositorio', async () => {
		const repository = createMockRepository()
		const creator = new UserCreator(repository)

		await creator.create(baseParams)
		expect(repository.save).toHaveBeenCalledWith({
			payload: { employeeId: EMPLOYEE_ID, roleId: '1' }
		})

		await creator.create({ ...baseParams, id: VALID_ID })
		expect(repository.update).toHaveBeenCalledWith({
			id: VALID_ID,
			payload: { employeeId: EMPLOYEE_ID, roleId: '1' }
		})
	})

	it('valida VO de empleado y preserva errores tipados', async () => {
		const repository = createMockRepository()
		const creator = new UserCreator(repository)

		await expect(creator.create({ ...baseParams, employeeId: 'no-uuid' })).rejects.toThrow()

		const conflictCreator = new UserCreator(
			createMockRepository({ update: vi.fn().mockRejectedValue(new ConflictError('409')) })
		)
		await expect(
			conflictCreator.create({ ...baseParams, id: VALID_ID })
		).rejects.toBeInstanceOf(ConflictError)

		const forbiddenCreator = new UserCreator(
			createMockRepository({ save: vi.fn().mockRejectedValue(new ForbiddenError('403')) })
		)
		await expect(forbiddenCreator.create(baseParams)).rejects.toBeInstanceOf(ForbiddenError)
	})
})
