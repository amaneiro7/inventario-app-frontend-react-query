import { describe, expect, it, vi } from 'vitest'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { type KnownErrorRepository } from '../domain/repository/KnownErrorRepository'
import { type ManualRepository } from '../domain/repository/ManualRepository'
import { KnownErrorCreator } from './KnownErrorUseCases'
import { ManualCreator, ManualPublisher } from './ManualUseCases'

function createManualRepo(overrides: Partial<ManualRepository> = {}): ManualRepository {
	return {
		getDashboard: vi.fn(),
		getAll: vi.fn(),
		getById: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Manual creado' }),
		update: vi.fn().mockResolvedValue({ message: 'Manual actualizado' }),
		publish: vi.fn().mockResolvedValue({ message: 'Estado actualizado' }),
		delete: vi.fn(),
		downloadPdf: vi.fn(),
		...overrides
	}
}

function createKnownErrorRepo(
	overrides: Partial<KnownErrorRepository> = {}
): KnownErrorRepository {
	return {
		getAll: vi.fn(),
		getById: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Error creado' }),
		update: vi.fn().mockResolvedValue({ message: 'Error actualizado' }),
		incrementOccurrence: vi.fn(),
		verify: vi.fn(),
		delete: vi.fn(),
		...overrides
	}
}

describe('KnowledgeBase use cases', () => {
	it('ManualCreator guarda/actualiza desde formulario y preserva errores tipados', async () => {
		const repo = createManualRepo()
		const creator = new ManualCreator(repo)

		const res = await creator.createFromForm({
			title: 'Manual VPN',
			slug: '',
			summary: 'Guía',
			manualType: 'USER_GUIDE',
			format: 'MARKDOWN',
			content: '# Paso 1',
			documentVersion: '1.0',
			status: 'DRAFT',
			file: null,
			removeFile: false,
			hasExistingFile: false,
			categoryIds: [],
			modelIds: [],
			softwareIds: [],
			operatingSystemFamilyIds: []
		})
		expect(res).toEqual({ message: 'Manual creado' })
		expect(repo.save).toHaveBeenCalledTimes(1)

		const conflictCreator = new ManualCreator(
			createManualRepo({ update: vi.fn().mockRejectedValue(new ConflictError('409')) })
		)
		await expect(
			conflictCreator.create({
				id: 'man-1',
				body: {
					title: 'Manual',
					manualType: 'POLICY',
					format: 'MARKDOWN',
					categoryIds: [],
					modelIds: [],
					softwareIds: [],
					operatingSystemFamilyIds: []
				}
			})
		).rejects.toBeInstanceOf(ConflictError)
	})

	it('ManualPublisher bloquea publicación si faltan requisitos del formato', async () => {
		const repo = createManualRepo()
		const publisher = new ManualPublisher(repo)

		await expect(
			publisher.execute({
				id: 'man-1',
				status: 'PUBLISHED',
				manual: { format: 'HYBRID', content: '# Texto', hasFile: false }
			})
		).rejects.toThrow(/Híbrido/i)

		expect(repo.publish).not.toHaveBeenCalled()
	})

	it('KnownErrorCreator normaliza código y preserva ForbiddenError', async () => {
		const repo = createKnownErrorRepo()
		const creator = new KnownErrorCreator(repo)

		await creator.createFromForm({
			code: ' err-99 ',
			technicalCode: '',
			title: 'Falla conocida',
			symptoms: 'No inicia servicio',
			rootCause: '',
			resolutionSteps: 'Ejecutar diagnóstico',
			workaround: '',
			severity: 'MEDIUM',
			status: 'DRAFT',
			occurrenceCount: '2',
			categoryIds: [],
			modelIds: [],
			softwareIds: [],
			operatingSystemFamilyIds: []
		})

		expect(repo.save).toHaveBeenCalledWith(
			expect.objectContaining({ code: 'ERR-99', occurrenceCount: 2 })
		)

		const forbiddenCreator = new KnownErrorCreator(
			createKnownErrorRepo({
				save: vi.fn().mockRejectedValue(new ForbiddenError('Sin permiso'))
			})
		)
		await expect(
			forbiddenCreator.create({
				payload: {
					code: 'ERR-99',
					title: 'Falla conocida',
					symptoms: 'No inicia servicio',
					resolutionSteps: 'Ejecutar diagnóstico',
					severity: 'LOW',
					categoryIds: [],
					modelIds: [],
					softwareIds: [],
					operatingSystemFamilyIds: []
				}
			})
		).rejects.toBeInstanceOf(ForbiddenError)
	})
})
