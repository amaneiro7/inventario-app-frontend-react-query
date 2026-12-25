import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type BrandRepository } from '../domain/repository/BrandRepository'
import { BrandCreator } from './BrandCreator'

function createMockRepository(overrides: Partial<BrandRepository> = {}): BrandRepository {
	return {
		getById: vi.fn(),
		getAll: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Marca creada' }),
		update: vi.fn().mockResolvedValue({ message: 'Marca actualizada' }),
		...overrides
	}
}

describe('BrandCreator', () => {
	it('guarda una nueva marca validando las reglas de dominio', async () => {
		const repository = createMockRepository()
		const creator = new BrandCreator(repository)

		const result = await creator.create({
			name: 'Lenovo',
			categories: ['1', '2']
		})

		expect(result).toEqual({ message: 'Marca creada' })
		expect(repository.save).toHaveBeenCalledWith({
			payload: {
				name: 'Lenovo',
				categories: ['1', '2']
			}
		})
		expect(repository.update).not.toHaveBeenCalled()
	})

	it('actualiza una marca existente validando BrandId', async () => {
		const repository = createMockRepository()
		const creator = new BrandCreator(repository)
		const id = '550e8400-e29b-41d4-a716-446655440000'

		const result = await creator.create({
			id,
			name: 'Dell Technologies',
			categories: ['1']
		})

		expect(result).toEqual({ message: 'Marca actualizada' })
		expect(repository.update).toHaveBeenCalledWith({
			id,
			payload: {
				name: 'Dell Technologies',
				categories: ['1']
			}
		})
		expect(repository.save).not.toHaveBeenCalled()
	})

	it('rechaza un nombre inválido sin invocar al repositorio', async () => {
		const repository = createMockRepository()
		const creator = new BrandCreator(repository)

		await expect(
			creator.create({
				name: 'A',
				categories: []
			})
		).rejects.toThrow(/entre 2 y 100 caracteres/i)

		expect(repository.save).not.toHaveBeenCalled()
		expect(repository.update).not.toHaveBeenCalled()
	})

	it('preserva errores tipados ConflictError y ForbiddenError sin envolverlos', async () => {
		const conflict = new ConflictError('Conflicto de marca')
		const forbidden = new ForbiddenError('Sin permiso para editar marcas')

		const conflictCreator = new BrandCreator(
			createMockRepository({
				update: vi.fn().mockRejectedValue(conflict)
			})
		)
		const forbiddenCreator = new BrandCreator(
			createMockRepository({
				save: vi.fn().mockRejectedValue(forbidden)
			})
		)

		await expect(
			conflictCreator.create({
				id: '550e8400-e29b-41d4-a716-446655440000',
				name: 'HP Inc',
				categories: []
			})
		).rejects.toBeInstanceOf(ConflictError)

		await expect(
			forbiddenCreator.create({
				name: 'HP Inc',
				categories: []
			})
		).rejects.toBeInstanceOf(ForbiddenError)
	})
})
