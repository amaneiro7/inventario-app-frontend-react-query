import { type Response } from '@/entities/shared/domain/methods/Response'
import { fetching } from '@/shared/api/api'
import { SOFTWARE_ASSIGNMENTS_URL } from '../../domain/entity/baseUrl'
import { type SoftwareAssignmentRepository } from '../../domain/repository/SoftwareAssignmentRepository'
import {
	normalizeListResponse,
	type PendingSoftwareDevicesQueryParams,
	type PendingSoftwareDevicesResponse,
	type SoftwareAssignmentAssignPayload,
	type SoftwareAssignmentDto,
	type SoftwareAssignmentUnassignPayload,
	type SoftwareQueryParams
} from '../../domain/software.types'
import { buildSoftwareQueryString } from './buildSoftwareQueryString'

export class SoftwareAssignmentHttpRepository implements SoftwareAssignmentRepository {
	async getAll(params: SoftwareQueryParams = {}): Promise<Response<SoftwareAssignmentDto>> {
		const raw = await fetching<Response<SoftwareAssignmentDto> | SoftwareAssignmentDto[]>({
			method: 'GET',
			url: `${SOFTWARE_ASSIGNMENTS_URL}${buildSoftwareQueryString(params)}`
		})
		return normalizeListResponse(raw)
	}

	async getById(id: string): Promise<SoftwareAssignmentDto> {
		return await fetching<SoftwareAssignmentDto>({
			method: 'GET',
			url: `${SOFTWARE_ASSIGNMENTS_URL}/${encodeURIComponent(id)}`
		})
	}

	async getPendingDevices(
		params: PendingSoftwareDevicesQueryParams = {}
	): Promise<PendingSoftwareDevicesResponse> {
		const search = new URLSearchParams()
		for (const [key, value] of Object.entries(params)) {
			if (value !== undefined && value !== '') {
				search.set(key, String(value))
			}
		}
		const qs = search.toString()
		return await fetching<PendingSoftwareDevicesResponse>({
			method: 'GET',
			url: `${SOFTWARE_ASSIGNMENTS_URL}/pending-devices${qs ? `?${qs}` : ''}`
		})
	}

	async assign(
		payload: SoftwareAssignmentAssignPayload
	): Promise<{ message: string; data?: SoftwareAssignmentDto }> {
		return await fetching({
			method: 'POST',
			url: SOFTWARE_ASSIGNMENTS_URL,
			data: payload
		})
	}

	async unassign(
		id: string,
		payload: SoftwareAssignmentUnassignPayload
	): Promise<{ message: string; data?: SoftwareAssignmentDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${SOFTWARE_ASSIGNMENTS_URL}/${encodeURIComponent(id)}/unassign`,
			data: payload
		})
	}
}
