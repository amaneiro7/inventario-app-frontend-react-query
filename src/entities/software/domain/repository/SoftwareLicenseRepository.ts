import { type Response } from '@/entities/shared/domain/methods/Response'
import {
	type SoftwareLicenseDto,
	type SoftwareLicensePayload,
	type SoftwareQueryParams
} from '../software.types'

export abstract class SoftwareLicenseRepository {
	abstract getAll(params?: SoftwareQueryParams): Promise<Response<SoftwareLicenseDto>>
	abstract getById(id: string): Promise<SoftwareLicenseDto>
	abstract save(
		payload: SoftwareLicensePayload
	): Promise<{ message: string; data?: SoftwareLicenseDto }>
	abstract update(
		id: string,
		payload: Partial<SoftwareLicensePayload>
	): Promise<{ message: string; data?: SoftwareLicenseDto }>
	abstract delete(id: string): Promise<{ message: string }>
}
