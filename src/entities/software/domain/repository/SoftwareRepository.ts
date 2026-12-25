import { type Response } from '@/entities/shared/domain/methods/Response'
import {
	type SoftwareDashboardDto,
	type SoftwareDto,
	type SoftwarePayload,
	type SoftwareQueryParams
} from '../software.types'

export abstract class SoftwareRepository {
	abstract getDashboard(): Promise<SoftwareDashboardDto>
	abstract getAll(params?: SoftwareQueryParams): Promise<Response<SoftwareDto>>
	abstract getById(id: string): Promise<SoftwareDto>
	abstract save(payload: SoftwarePayload): Promise<{ message: string; data?: SoftwareDto }>
	abstract update(
		id: string,
		payload: Partial<SoftwarePayload>
	): Promise<{ message: string; data?: SoftwareDto }>
	abstract delete(id: string): Promise<{ message: string }>
}
