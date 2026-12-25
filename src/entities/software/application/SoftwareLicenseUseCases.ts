import { type Response } from '@/entities/shared/domain/methods/Response'
import { SoftwareLicense } from '../domain/entity/SoftwareLicense'
import { type SoftwareLicenseRepository } from '../domain/repository/SoftwareLicenseRepository'
import {
	type SoftwareLicenseDto,
	type SoftwareLicensePayload,
	type SoftwareQueryParams
} from '../domain/software.types'

export class SoftwareLicenseGetByCriteria {
	constructor(private readonly repository: SoftwareLicenseRepository) {}

	async search(params: SoftwareQueryParams = {}): Promise<Response<SoftwareLicenseDto>> {
		return await this.repository.getAll(params)
	}
}

export class SoftwareLicenseGetter {
	constructor(private readonly repository: SoftwareLicenseRepository) {}

	async execute(id: string): Promise<SoftwareLicenseDto> {
		return await this.repository.getById(id)
	}
}

export class SoftwareLicenseCreator {
	constructor(private readonly repository: SoftwareLicenseRepository) {}

	async create({
		id,
		payload
	}: {
		id?: string
		payload: SoftwareLicensePayload
	}): Promise<{ message: string; data?: SoftwareLicenseDto }> {
		const validatedPayload = SoftwareLicense.create(payload).toPrimitives()
		return id
			? await this.repository.update(id, validatedPayload)
			: await this.repository.save(validatedPayload)
	}
}

export class SoftwareLicenseDeleter {
	constructor(private readonly repository: SoftwareLicenseRepository) {}

	async execute(id: string): Promise<{ message: string }> {
		return await this.repository.delete(id)
	}
}
