import { type Response } from '@/entities/shared/domain/methods/Response'
import {
	type SoftwareAssignmentAssignPayload,
	type SoftwareAssignmentDto,
	type SoftwareAssignmentUnassignPayload,
	type SoftwareQueryParams
} from '../software.types'

export abstract class SoftwareAssignmentRepository {
	abstract getAll(params?: SoftwareQueryParams): Promise<Response<SoftwareAssignmentDto>>
	abstract getById(id: string): Promise<SoftwareAssignmentDto>
	abstract assign(
		payload: SoftwareAssignmentAssignPayload
	): Promise<{ message: string; data?: SoftwareAssignmentDto }>
	abstract unassign(
		id: string,
		payload: SoftwareAssignmentUnassignPayload
	): Promise<{ message: string; data?: SoftwareAssignmentDto }>
}
