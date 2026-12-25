import { type Response } from '@/entities/shared/domain/methods/Response'
import { KnownError } from '../domain/entity/KnownError'
import {
	type KnowledgeBaseQueryParams,
	type KnownErrorDto,
	type KnownErrorFormValues,
	type KnownErrorPayload,
	type KnownErrorStatus
} from '../domain/knowledgeBase.types'
import { type KnownErrorRepository } from '../domain/repository/KnownErrorRepository'

export class KnownErrorGetByCriteria {
	constructor(private readonly repository: KnownErrorRepository) {}

	async search(params: KnowledgeBaseQueryParams = {}): Promise<Response<KnownErrorDto>> {
		return await this.repository.getAll(params)
	}
}

export class KnownErrorGetter {
	constructor(private readonly repository: KnownErrorRepository) {}

	async execute(id: string): Promise<KnownErrorDto> {
		return await this.repository.getById(id)
	}
}

export class KnownErrorCreator {
	constructor(private readonly repository: KnownErrorRepository) {}

	async create({
		id,
		payload
	}: {
		id?: string
		payload: KnownErrorPayload
	}): Promise<{ message: string; data?: KnownErrorDto }> {
		const validated = KnownError.create({
			id,
			code: payload.code,
			technicalCode: payload.technicalCode ?? '',
			title: payload.title,
			symptoms: payload.symptoms,
			rootCause: payload.rootCause ?? '',
			resolutionSteps: payload.resolutionSteps,
			workaround: payload.workaround ?? '',
			severity: payload.severity,
			status: payload.status ?? 'DRAFT',
			occurrenceCount: String(payload.occurrenceCount ?? 0),
			categoryIds: payload.categoryIds ?? [],
			modelIds: payload.modelIds ?? [],
			softwareIds: payload.softwareIds ?? [],
			operatingSystemFamilyIds: payload.operatingSystemFamilyIds ?? []
		}).toPrimitives()
		return id
			? await this.repository.update(id, validated)
			: await this.repository.save(validated)
	}

	async createFromForm(
		values: KnownErrorFormValues
	): Promise<{ message: string; data?: KnownErrorDto }> {
		const validated = KnownError.create(values).toPrimitives()
		return values.id
			? await this.repository.update(values.id, validated)
			: await this.repository.save(validated)
	}
}

export class KnownErrorOccurrenceIncrementer {
	constructor(private readonly repository: KnownErrorRepository) {}

	async execute(id: string): Promise<{ message: string; data?: KnownErrorDto }> {
		return await this.repository.incrementOccurrence(id)
	}
}

export class KnownErrorVerifier {
	constructor(private readonly repository: KnownErrorRepository) {}

	async execute({
		id,
		status = 'ACTIVE'
	}: {
		id: string
		status?: KnownErrorStatus
	}): Promise<{ message: string; data?: KnownErrorDto }> {
		return await this.repository.verify(id, status)
	}
}

export class KnownErrorDeleter {
	constructor(private readonly repository: KnownErrorRepository) {}

	async execute(id: string): Promise<{ message: string }> {
		return await this.repository.delete(id)
	}
}
