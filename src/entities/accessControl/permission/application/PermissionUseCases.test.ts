import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type PermissionRepository } from '../domain/repository/PermissionRepository'
import { PermissionCreator } from './PermissionCreator'
import { PermissionRemover } from './PermissionRemover'

const VALID_ID = '11111111-1111-4111-8111-111111111111'

function createMockRepository(
	overrides: Partial<PermissionRepository> = {}
): PermissionRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Creado' }),
		update: vi.fn().mockResolvedValue({ message: 'Actualizado' }),
		deleteById: vi.fn().mockResolvedValue(undefined),
		...overrides
	}
}

describe('Permission use cases', () => {
	const baseParams = {
		name: 'devices:read',
		description: 'Leer dispositivos'
	}

	it('crea, actualiza y elimina un permiso preservando errores tipados', async () => {
		const repository = createMockRepository()
		const creator = new PermissionCreator(repository)
		const remover = new PermissionRemover(repository)

		await creator.create(baseParams)
		expect(repository.save).toHaveBeenCalledTimes(1)

		await creator.create({ ...baseParams, id: VALID_ID })
		expect(repository.update).toHaveBeenCalledWith(expect.objectContaining({ id: VALID_ID }))

		await remover.execute({ id: VALID_ID })
		expect(repository.deleteById).toHaveBeenCalledWith({ id: VALID_ID })

		const conflictCreator = new PermissionCreator(
			createMockRepository({ update: vi.fn().mockRejectedValue(new ConflictError('409')) })
		)
		await expect(
			conflictCreator.create({ ...baseParams, id: VALID_ID })
		).rejects.toBeInstanceOf(ConflictError)

		const forbiddenRemover = new PermissionRemover(
			createMockRepository({
				deleteById: vi.fn().mockRejectedValue(new ForbiddenError('403'))
			})
		)
		await expect(forbiddenRemover.execute({ id: VALID_ID })).rejects.toBeInstanceOf(
			ForbiddenError
		)
	})
})
