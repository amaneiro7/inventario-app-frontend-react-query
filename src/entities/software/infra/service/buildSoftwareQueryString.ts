import { type SoftwareQueryParams } from '../../domain/software.types'

export function buildSoftwareQueryString(params: SoftwareQueryParams): string {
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
