import { Criteria } from '@/entities/shared/domain/criteria/Criteria'
import { type FiltersPrimitives } from '@/entities/shared/domain/criteria/Filter'
import { Operator } from '@/entities/shared/domain/criteria/FilterOperators'
import { type Response } from '@/entities/shared/domain/methods/Response'
import { fetching } from '@/shared/api/api'
import { SOFTWARE_PROFILES_URL } from '../../domain/entity/baseUrl'
import { type SoftwareProfileRepository } from '../../domain/repository/SoftwareProfileRepository'
import { normalizeListResponse } from '../../domain/software.types'
import {
	type ApplySoftwareProfilePayload,
	type ApplySoftwareProfileResponse,
	type DeviceSoftwareComplianceDto,
	type SoftwareProfileDto,
	type SoftwareProfilePayload,
	type SoftwareProfileQueryParams
} from '../../domain/softwareProfile.types'

export class SoftwareProfileHttpRepository implements SoftwareProfileRepository {
	async getAll(
		params: SoftwareProfileQueryParams = {}
	): Promise<Response<SoftwareProfileDto>> {
		const filters: FiltersPrimitives[] = []
		if (params.search?.trim()) {
			filters.push({
				field: 'name',
				operator: Operator.CONTAINS,
				value: params.search.trim()
			})
		}
		if (params.isBaseDefault !== undefined) {
			filters.push({
				field: 'isBaseDefault',
				operator: Operator.EQUAL,
				value: params.isBaseDefault
			})
		}
		if (params.isActive !== undefined) {
			filters.push({
				field: 'isActive',
				operator: Operator.EQUAL,
				value: params.isActive
			})
		}
		if (params.cargoId) {
			filters.push({ field: 'cargoId', operator: Operator.EQUAL, value: params.cargoId })
		}
		if (params.categoryId) {
			filters.push({
				field: 'categoryId',
				operator: Operator.EQUAL,
				value: params.categoryId
			})
		}

		const criteria = Criteria.fromValues(
			filters,
			undefined,
			undefined,
			params.pageSize ?? 25,
			params.pageNumber ?? 1
		)
		const qs = criteria.buildQuery(criteria)
		const raw = await fetching<Response<SoftwareProfileDto> | SoftwareProfileDto[]>({
			method: 'GET',
			url: `${SOFTWARE_PROFILES_URL}${qs ? `?${qs}` : ''}`
		})
		return normalizeListResponse(raw)
	}

	async getById(id: string): Promise<SoftwareProfileDto> {
		return await fetching<SoftwareProfileDto>({
			method: 'GET',
			url: `${SOFTWARE_PROFILES_URL}/${encodeURIComponent(id)}`
		})
	}

	async save(
		payload: SoftwareProfilePayload
	): Promise<{ message: string; data?: SoftwareProfileDto }> {
		return await fetching({
			method: 'POST',
			url: SOFTWARE_PROFILES_URL,
			data: payload
		})
	}

	async update(
		id: string,
		payload: Partial<SoftwareProfilePayload> & { version: number }
	): Promise<{ message: string; data?: SoftwareProfileDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${SOFTWARE_PROFILES_URL}/${encodeURIComponent(id)}`,
			data: payload
		})
	}

	async delete(id: string): Promise<{ message: string }> {
		return await fetching({
			method: 'DELETE',
			url: `${SOFTWARE_PROFILES_URL}/${encodeURIComponent(id)}`
		})
	}

	async getDeviceCompliance(deviceId: string): Promise<DeviceSoftwareComplianceDto> {
		return await fetching<DeviceSoftwareComplianceDto>({
			method: 'GET',
			url: `${SOFTWARE_PROFILES_URL}/devices/${encodeURIComponent(deviceId)}/compliance`
		})
	}

	async applyToDevice(
		deviceId: string,
		payload: ApplySoftwareProfilePayload = {}
	): Promise<ApplySoftwareProfileResponse> {
		return await fetching<ApplySoftwareProfileResponse>({
			method: 'POST',
			url: `${SOFTWARE_PROFILES_URL}/devices/${encodeURIComponent(deviceId)}/apply`,
			data: payload
		})
	}
}
