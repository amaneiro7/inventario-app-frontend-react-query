import { type Response } from '@/entities/shared/domain/methods/Response'
import { fetching } from '@/shared/api/api'
import { SOFTWARE_URL } from '../../domain/entity/baseUrl'
import { type SoftwareRepository } from '../../domain/repository/SoftwareRepository'
import {
	normalizeListResponse,
	type SoftwareDashboardDto,
	type SoftwareDto,
	type SoftwarePayload,
	type SoftwareQueryParams
} from '../../domain/software.types'
import { buildSoftwareQueryString } from './buildSoftwareQueryString'

export class SoftwareHttpRepository implements SoftwareRepository {
	async getDashboard(): Promise<SoftwareDashboardDto> {
		return await fetching<SoftwareDashboardDto>({
			method: 'GET',
			url: `${SOFTWARE_URL}/dashboard`
		})
	}

	async getAll(params: SoftwareQueryParams = {}): Promise<Response<SoftwareDto>> {
		const raw = await fetching<Response<SoftwareDto> | SoftwareDto[]>({
			method: 'GET',
			url: `${SOFTWARE_URL}${buildSoftwareQueryString(params)}`
		})
		return normalizeListResponse(raw)
	}

	async getById(id: string): Promise<SoftwareDto> {
		return await fetching<SoftwareDto>({
			method: 'GET',
			url: `${SOFTWARE_URL}/${encodeURIComponent(id)}`
		})
	}

	async save(payload: SoftwarePayload): Promise<{ message: string; data?: SoftwareDto }> {
		return await fetching({
			method: 'POST',
			url: SOFTWARE_URL,
			data: payload
		})
	}

	async update(
		id: string,
		payload: Partial<SoftwarePayload>
	): Promise<{ message: string; data?: SoftwareDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${SOFTWARE_URL}/${encodeURIComponent(id)}`,
			data: payload
		})
	}

	async delete(id: string): Promise<{ message: string }> {
		return await fetching({
			method: 'DELETE',
			url: `${SOFTWARE_URL}/${encodeURIComponent(id)}`
		})
	}
}
