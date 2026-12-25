import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type MigrationRuleRepository } from '../domain/repository/MigrationRuleRepository'
import { MigrationRuleCreator } from './MigrationRuleCreator'
import { MigrationRuleRemover } from './MigrationRuleRemover'

const VALID_ID = '11111111-1111-4111-8111-111111111111'
const PROCESSOR_ID = '22222222-2222-4222-8222-222222222222'

function createMockRepository(
	overrides: Partial<MigrationRuleRepository> = {}
): MigrationRuleRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Creado' }),
		update: vi.fn().mockResolvedValue({ message: 'Actualizado' }),
		deleteById: vi.fn().mockResolvedValue(undefined),
		...overrides
	}
}

describe('MigrationRule use cases', () => {
	const baseParams = {
		minRamGb: 8,
		minDiskGb: 256,
		isActive: true,
		approvedProcessors: [PROCESSOR_ID],
		approvedOperatingSystems: ['1']
	}

	it('crea, actualiza y elimina una regla preservando errores tipados', async () => {
		const repository = createMockRepository()
		const creator = new MigrationRuleCreator(repository)
		const remover = new MigrationRuleRemover(repository)

		await creator.create(baseParams)
		expect(repository.save).toHaveBeenCalledTimes(1)

		await creator.create({ ...baseParams, id: VALID_ID })
		expect(repository.update).toHaveBeenCalledWith(expect.objectContaining({ id: VALID_ID }))

		await remover.execute({ id: VALID_ID })
		expect(repository.deleteById).toHaveBeenCalledWith({ id: VALID_ID })

		const conflictCreator = new MigrationRuleCreator(
			createMockRepository({ update: vi.fn().mockRejectedValue(new ConflictError('409')) })
		)
		await expect(
			conflictCreator.create({ ...baseParams, id: VALID_ID })
		).rejects.toBeInstanceOf(ConflictError)

		const forbiddenRemover = new MigrationRuleRemover(
			createMockRepository({
				deleteById: vi.fn().mockRejectedValue(new ForbiddenError('403'))
			})
		)
		await expect(forbiddenRemover.execute({ id: VALID_ID })).rejects.toBeInstanceOf(
			ForbiddenError
		)
	})
})
