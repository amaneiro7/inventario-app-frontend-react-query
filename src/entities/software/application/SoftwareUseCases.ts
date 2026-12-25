import { type Response } from '@/entities/shared/domain/methods/Response'
import { Software } from '../domain/entity/Software'
import { type SoftwareRepository } from '../domain/repository/SoftwareRepository'
import {
	type SoftwareDashboardDto,
	type SoftwareDto,
	type SoftwarePayload,
	type SoftwareQueryParams
} from '../domain/software.types'

export class SoftwareDashboardGetter {
	constructor(private readonly repository: SoftwareRepository) {}

	async execute(): Promise<SoftwareDashboardDto> {
		return await this.repository.getDashboard()
	}
}

export class SoftwareGetByCriteria {
	constructor(private readonly repository: SoftwareRepository) {}

	async search(params: SoftwareQueryParams = {}): Promise<Response<SoftwareDto>> {
		return await this.repository.getAll(params)
	}
}

export class SoftwareGetter {
	constructor(private readonly repository: SoftwareRepository) {}

	async execute(id: string): Promise<SoftwareDto> {
		return await this.repository.getById(id)
	}
}

export class SoftwareCreator {
	constructor(private readonly repository: SoftwareRepository) {}

	async create({
		id,
		payload
	}: {
		id?: string
		payload: SoftwarePayload
	}): Promise<{ message: string; data?: SoftwareDto }> {
		const validatedPayload = Software.create(payload).toPrimitives()
		return id
			? await this.repository.update(id, validatedPayload)
			: await this.repository.save(validatedPayload)
	}
}

export class SoftwareDeleter {
	constructor(private readonly repository: SoftwareRepository) {}

	async execute(id: string): Promise<{ message: string }> {
		return await this.repository.delete(id)
	}
}
