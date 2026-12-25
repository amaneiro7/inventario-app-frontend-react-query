import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type PermissionGroupRepository } from '../domain/repository/PermissionGroupRepository'
import { PermissionGroupCreator } from './PermissionGroupCreator'
import { PermissionGroupRemover } from './PermissionGroupRemover'

const VALID_ID = '11111111-1111-4111-8111-111111111111'
const PERMISSION_ID = '22222222-2222-4222-8222-222222222222'

function createMockRepository(
	overrides: Partial<PermissionGroupRepository> = {}
): PermissionGroupRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Creado' }),
		update: vi.fn().mockResolvedValue({ message: 'Actualizado' }),
		deleteById: vi.fn().mockResolvedValue(undefined),
		...overrides
	}
}

describe('PermissionGroup use cases', () => {
	const baseParams = {
		name: 'Soporte Nivel 1',
		description: 'Permisos básicos de soporte',
		permissions: [PERMISSION_ID]
	}

	it('crea, actualiza y elimina un grupo preservando errores tipados', async () => {
		const repository = createMockRepository()
		const creator = new PermissionGroupCreator(repository)
		const remover = new PermissionGroupRemover(repository)

		await creator.create(baseParams)
		expect(repository.save).toHaveBeenCalledTimes(1)

		await creator.create({ ...baseParams, id: VALID_ID })
		expect(repository.update).toHaveBeenCalledWith(expect.objectContaining({ id: VALID_ID }))

		await remover.execute({ id: VALID_ID })
		expect(repository.deleteById).toHaveBeenCalledWith({ id: VALID_ID })

		const conflictCreator = new PermissionGroupCreator(
			createMockRepository({ update: vi.fn().mockRejectedValue(new ConflictError('409')) })
		)
		await expect(
			conflictCreator.create({ ...baseParams, id: VALID_ID })
		).rejects.toBeInstanceOf(ConflictError)

		const forbiddenRemover = new PermissionGroupRemover(
			createMockRepository({
				deleteById: vi.fn().mockRejectedValue(new ForbiddenError('403'))
			})
		)
		await expect(forbiddenRemover.execute({ id: VALID_ID })).rejects.toBeInstanceOf(
			ForbiddenError
		)
	})
})
