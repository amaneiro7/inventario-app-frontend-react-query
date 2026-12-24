import { fetching } from '@/shared/api/api'
import { Criteria } from '@/entities/shared/domain/criteria/Criteria'
import { type FiltersPrimitives } from '@/entities/shared/domain/criteria/Filter'
import { Operator } from '@/entities/shared/domain/criteria/FilterOperators'
import { type Response } from '@/entities/shared/domain/methods/Response'
import {
	normalizeListResponse,
	type SoftwareAssignmentAssignPayload,
	type SoftwareAssignmentDto,
	type SoftwareAssignmentUnassignPayload,
	type SoftwareDashboardDto,
	type SoftwareDto,
	type SoftwareLicenseDto,
	type SoftwareLicensePayload,
	type SoftwarePayload,
	type SoftwareQueryParams
} from '../domain/software.types'
import {
	type ApplySoftwareProfilePayload,
	type ApplySoftwareProfileResponse,
	type DeviceSoftwareComplianceDto,
	type SoftwareProfileDto,
	type SoftwareProfilePayload,
	type SoftwareProfileQueryParams
} from '../domain/softwareProfile.types'

const SOFTWARE_URL = 'software'
const SOFTWARE_LICENSES_URL = 'software-licenses'
const SOFTWARE_ASSIGNMENTS_URL = 'software-assignments'
const SOFTWARE_PROFILES_URL = 'software-profiles'

function buildQueryString(params: SoftwareQueryParams): string {
	const searchParams = new URLSearchParams()
	if (params.pageNumber !== undefined) {
		searchParams.set('pageNumber', String(params.pageNumber))
	}
	if (params.pageSize !== undefined) {
		searchParams.set('pageSize', String(params.pageSize))
	}
	if (params.search?.trim()) {
		searchParams.set('search', params.search.trim())
		searchParams.set('name', params.search.trim())
	}
	if (params.softwareType) searchParams.set('softwareType', params.softwareType)
	if (params.licenseModel) searchParams.set('licenseModel', params.licenseModel)
	if (params.approvalStatus) searchParams.set('approvalStatus', params.approvalStatus)
	if (params.status) searchParams.set('status', params.status)
	if (params.softwareId) searchParams.set('softwareId', params.softwareId)
	if (params.deviceId) searchParams.set('deviceId', params.deviceId)
	if (params.employeeId) searchParams.set('employeeId', params.employeeId)
	const qs = searchParams.toString()
	return qs ? `?${qs}` : ''
}

export const softwareApi = {
	async getDashboard(): Promise<SoftwareDashboardDto> {
		return await fetching<SoftwareDashboardDto>({
			method: 'GET',
			url: `${SOFTWARE_URL}/dashboard`
		})
	},

	// --- Catálogo de Software ---
	async listSoftware(params: SoftwareQueryParams = {}): Promise<Response<SoftwareDto>> {
		const raw = await fetching<Response<SoftwareDto> | SoftwareDto[]>({
			method: 'GET',
			url: `${SOFTWARE_URL}${buildQueryString(params)}`
		})
		return normalizeListResponse(raw)
	},

	async getSoftwareById(id: string): Promise<SoftwareDto> {
		return await fetching<SoftwareDto>({
			method: 'GET',
			url: `${SOFTWARE_URL}/${encodeURIComponent(id)}`
		})
	},

	async createSoftware(payload: SoftwarePayload): Promise<{ message: string; data?: SoftwareDto }> {
		return await fetching({
			method: 'POST',
			url: SOFTWARE_URL,
			data: payload
		})
	},

	async updateSoftware(
		id: string,
		payload: Partial<SoftwarePayload>
	): Promise<{ message: string; data?: SoftwareDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${SOFTWARE_URL}/${encodeURIComponent(id)}`,
			data: payload
		})
	},

	async deleteSoftware(id: string): Promise<{ message: string }> {
		return await fetching({
			method: 'DELETE',
			url: `${SOFTWARE_URL}/${encodeURIComponent(id)}`
		})
	},

	// --- Licencias ---
	async listLicenses(params: SoftwareQueryParams = {}): Promise<Response<SoftwareLicenseDto>> {
		const raw = await fetching<Response<SoftwareLicenseDto> | SoftwareLicenseDto[]>({
			method: 'GET',
			url: `${SOFTWARE_LICENSES_URL}${buildQueryString(params)}`
		})
		return normalizeListResponse(raw)
	},

	async getLicenseById(id: string): Promise<SoftwareLicenseDto> {
		return await fetching<SoftwareLicenseDto>({
			method: 'GET',
			url: `${SOFTWARE_LICENSES_URL}/${encodeURIComponent(id)}`
		})
	},

	async createLicense(
		payload: SoftwareLicensePayload
	): Promise<{ message: string; data?: SoftwareLicenseDto }> {
		return await fetching({
			method: 'POST',
			url: SOFTWARE_LICENSES_URL,
			data: payload
		})
	},

	async updateLicense(
		id: string,
		payload: Partial<SoftwareLicensePayload>
	): Promise<{ message: string; data?: SoftwareLicenseDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${SOFTWARE_LICENSES_URL}/${encodeURIComponent(id)}`,
			data: payload
		})
	},

	async deleteLicense(id: string): Promise<{ message: string }> {
		return await fetching({
			method: 'DELETE',
			url: `${SOFTWARE_LICENSES_URL}/${encodeURIComponent(id)}`
		})
	},

	// --- Asignaciones ---
	async listAssignments(
		params: SoftwareQueryParams = {}
	): Promise<Response<SoftwareAssignmentDto>> {
		const raw = await fetching<Response<SoftwareAssignmentDto> | SoftwareAssignmentDto[]>({
			method: 'GET',
			url: `${SOFTWARE_ASSIGNMENTS_URL}${buildQueryString(params)}`
		})
		return normalizeListResponse(raw)
	},

	async getAssignmentById(id: string): Promise<SoftwareAssignmentDto> {
		return await fetching<SoftwareAssignmentDto>({
			method: 'GET',
			url: `${SOFTWARE_ASSIGNMENTS_URL}/${encodeURIComponent(id)}`
		})
	},

	async assignSoftware(
		payload: SoftwareAssignmentAssignPayload
	): Promise<{ message: string; data?: SoftwareAssignmentDto }> {
		return await fetching({
			method: 'POST',
			url: SOFTWARE_ASSIGNMENTS_URL,
			data: payload
		})
	},

	async unassignSoftware(
		id: string,
		payload: SoftwareAssignmentUnassignPayload
	): Promise<{ message: string; data?: SoftwareAssignmentDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${SOFTWARE_ASSIGNMENTS_URL}/${encodeURIComponent(id)}/unassign`,
			data: payload
		})
	},

	// --- Perfiles Estándar de Software ---
	async listProfiles(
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
	},

	async getProfileById(id: string): Promise<SoftwareProfileDto> {
		return await fetching<SoftwareProfileDto>({
			method: 'GET',
			url: `${SOFTWARE_PROFILES_URL}/${encodeURIComponent(id)}`
		})
	},

	async createProfile(
		payload: SoftwareProfilePayload
	): Promise<{ message: string; data?: SoftwareProfileDto }> {
		return await fetching({
			method: 'POST',
			url: SOFTWARE_PROFILES_URL,
			data: payload
		})
	},

	async updateProfile(
		id: string,
		payload: Partial<SoftwareProfilePayload> & { version: number }
	): Promise<{ message: string; data?: SoftwareProfileDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${SOFTWARE_PROFILES_URL}/${encodeURIComponent(id)}`,
			data: payload
		})
	},

	async deleteProfile(id: string): Promise<{ message: string }> {
		return await fetching({
			method: 'DELETE',
			url: `${SOFTWARE_PROFILES_URL}/${encodeURIComponent(id)}`
		})
	},

	async getDeviceCompliance(deviceId: string): Promise<DeviceSoftwareComplianceDto> {
		return await fetching<DeviceSoftwareComplianceDto>({
			method: 'GET',
			url: `${SOFTWARE_PROFILES_URL}/devices/${encodeURIComponent(deviceId)}/compliance`
		})
	},

	async applyProfilesToDevice(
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
