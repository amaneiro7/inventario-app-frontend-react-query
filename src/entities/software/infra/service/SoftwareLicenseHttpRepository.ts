import { type Response } from '@/entities/shared/domain/methods/Response'
import { fetching } from '@/shared/api/api'
import { SOFTWARE_LICENSES_URL } from '../../domain/entity/baseUrl'
import { type SoftwareLicenseRepository } from '../../domain/repository/SoftwareLicenseRepository'
import {
	normalizeListResponse,
	type SoftwareLicenseDto,
	type SoftwareLicensePayload,
	type SoftwareQueryParams
} from '../../domain/software.types'
import { buildSoftwareQueryString } from './buildSoftwareQueryString'

export class SoftwareLicenseHttpRepository implements SoftwareLicenseRepository {
	async getAll(params: SoftwareQueryParams = {}): Promise<Response<SoftwareLicenseDto>> {
		const raw = await fetching<Response<SoftwareLicenseDto> | SoftwareLicenseDto[]>({
			method: 'GET',
			url: `${SOFTWARE_LICENSES_URL}${buildSoftwareQueryString(params)}`
		})
		return normalizeListResponse(raw)
	}

	async getById(id: string): Promise<SoftwareLicenseDto> {
		return await fetching<SoftwareLicenseDto>({
			method: 'GET',
			url: `${SOFTWARE_LICENSES_URL}/${encodeURIComponent(id)}`
		})
	}

	async save(
		payload: SoftwareLicensePayload
	): Promise<{ message: string; data?: SoftwareLicenseDto }> {
		return await fetching({
			method: 'POST',
			url: SOFTWARE_LICENSES_URL,
			data: payload
		})
	}

	async update(
		id: string,
		payload: Partial<SoftwareLicensePayload>
	): Promise<{ message: string; data?: SoftwareLicenseDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${SOFTWARE_LICENSES_URL}/${encodeURIComponent(id)}`,
			data: payload
		})
	}

	async delete(id: string): Promise<{ message: string }> {
		return await fetching({
			method: 'DELETE',
			url: `${SOFTWARE_LICENSES_URL}/${encodeURIComponent(id)}`
		})
	}
}
