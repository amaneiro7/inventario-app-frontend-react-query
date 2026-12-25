import { type Response } from '@/entities/shared/domain/methods/Response'
import { SoftwareProfile } from '../domain/entity/SoftwareProfile'
import { type SoftwareProfileRepository } from '../domain/repository/SoftwareProfileRepository'
import {
	type ApplySoftwareProfilePayload,
	type ApplySoftwareProfileResponse,
	type DeviceSoftwareComplianceDto,
	type SoftwareProfileDto,
	type SoftwareProfilePayload,
	type SoftwareProfileQueryParams
} from '../domain/softwareProfile.types'

export class SoftwareProfileGetByCriteria {
	constructor(private readonly repository: SoftwareProfileRepository) {}

	async search(
		params: SoftwareProfileQueryParams = {}
	): Promise<Response<SoftwareProfileDto>> {
		return await this.repository.getAll(params)
	}
}

export class SoftwareProfileGetter {
	constructor(private readonly repository: SoftwareProfileRepository) {}

	async execute(id: string): Promise<SoftwareProfileDto> {
		return await this.repository.getById(id)
	}
}

export class SoftwareProfileCreator {
	constructor(private readonly repository: SoftwareProfileRepository) {}

	async create({
		id,
		payload
	}: {
		id?: string
		payload: SoftwareProfilePayload
	}): Promise<{ message: string; data?: SoftwareProfileDto }> {
		if (id) {
			if (payload.version === undefined) {
				throw new Error('Falta el número de versión para actualizar el perfil.')
			}
			const validatedPayload = SoftwareProfile.create(payload).toPrimitives(true)
			return await this.repository.update(id, {
				...validatedPayload,
				version: payload.version
			})
		}

		const validatedPayload = SoftwareProfile.create(payload).toPrimitives(false)
		return await this.repository.save(validatedPayload)
	}
}

export class SoftwareProfileDeleter {
	constructor(private readonly repository: SoftwareProfileRepository) {}

	async execute(id: string): Promise<{ message: string }> {
		return await this.repository.delete(id)
	}
}

export class DeviceSoftwareComplianceGetter {
	constructor(private readonly repository: SoftwareProfileRepository) {}

	async execute(deviceId: string): Promise<DeviceSoftwareComplianceDto> {
		return await this.repository.getDeviceCompliance(deviceId)
	}
}

export class SoftwareProfileApplier {
	constructor(private readonly repository: SoftwareProfileRepository) {}

	async execute({
		deviceId,
		payload
	}: {
		deviceId: string
		payload?: ApplySoftwareProfilePayload
	}): Promise<ApplySoftwareProfileResponse> {
		return await this.repository.applyToDevice(deviceId, payload)
	}
}
