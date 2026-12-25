import { describe, expect, it, vi } from 'vitest'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type AccessPolicyRepository } from '../domain/repository/AccessPolicyRepository'
import { AccessPolicyRemover } from './AccessPolicyRemover'

function createMockRepository(
	overrides: Partial<AccessPolicyRepository> = {}
): AccessPolicyRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn(),
		update: vi.fn(),
		deleteById: vi.fn().mockResolvedValue(undefined),
		...overrides
	}
}

describe('AccessPolicyRemover', () => {
	it('elimina una política válida por ID', async () => {
		const id = '22222222-2222-4222-8222-222222222222'
		const repository = createMockRepository()
		const remover = new AccessPolicyRemover(repository)

		await remover.execute({ id })
		expect(repository.deleteById).toHaveBeenCalledWith({ id })
	})

	it('preserva ForbiddenError al fallar la eliminación', async () => {
		const id = '22222222-2222-4222-8222-222222222222'
		const remover = new AccessPolicyRemover(
			createMockRepository({
				deleteById: vi.fn().mockRejectedValue(new ForbiddenError('No autorizado'))
			})
		)

		await expect(remover.execute({ id })).rejects.toBeInstanceOf(ForbiddenError)
	})
})
