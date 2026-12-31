import { type Response } from '@/entities/shared/domain/methods/Response'
import { SoftwareAssignment } from '../domain/entity/SoftwareAssignment'
import { type SoftwareAssignmentRepository } from '../domain/repository/SoftwareAssignmentRepository'
import {
	type PendingSoftwareDevicesQueryParams,
	type PendingSoftwareDevicesResponse,
	type SoftwareAssignmentAssignPayload,
	type SoftwareAssignmentDto,
	type SoftwareAssignmentUnassignPayload,
	type SoftwareQueryParams
} from '../domain/software.types'

export class SoftwareAssignmentGetByCriteria {
	constructor(private readonly repository: SoftwareAssignmentRepository) {}

	async search(params: SoftwareQueryParams = {}): Promise<Response<SoftwareAssignmentDto>> {
		return await this.repository.getAll(params)
	}
}

export class SoftwareAssignmentGetter {
	constructor(private readonly repository: SoftwareAssignmentRepository) {}

	async execute(id: string): Promise<SoftwareAssignmentDto> {
		return await this.repository.getById(id)
	}
}

export class PendingSoftwareDevicesGetter {
	constructor(private readonly repository: SoftwareAssignmentRepository) {}

	async execute(
		params: PendingSoftwareDevicesQueryParams = {}
	): Promise<PendingSoftwareDevicesResponse> {
		return await this.repository.getPendingDevices(params)
	}
}

export class SoftwareAssigner {
	constructor(private readonly repository: SoftwareAssignmentRepository) {}

	async assign(
		payload: SoftwareAssignmentAssignPayload
	): Promise<{ message: string; data?: SoftwareAssignmentDto }> {
		const validatedPayload = SoftwareAssignment.create(payload).toPrimitives()
		return await this.repository.assign(validatedPayload)
	}
}

export class SoftwareUnassigner {
	constructor(private readonly repository: SoftwareAssignmentRepository) {}

	async unassign({
		id,
		payload
	}: {
		id: string
		payload: SoftwareAssignmentUnassignPayload
	}): Promise<{ message: string; data?: SoftwareAssignmentDto }> {
		return await this.repository.unassign(id, payload)
	}
}
