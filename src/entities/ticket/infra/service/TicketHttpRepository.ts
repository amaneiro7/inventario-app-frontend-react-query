import { saveAs } from 'file-saver'
import { fetching } from '@/shared/api/api'
import { api } from '@/shared/api/axios.config'
import { TICKETS_URL } from '../../domain/entity/baseUrl'
import type {
	AddTicketCommentPayload,
	ApprovalDecisionPayload,
	AssignTicketPayload,
	CancelAndCloneTicketPayload,
	CancelAndCloneTicketResultDto,
	CancelTicketPayload,
	CreateTicketPayload,
	LookupTicketDevicesParams,
	PauseTicketPayload,
	RedirectTicketPayload,
	ReopenTicketPayload,
	ResolveTicketPayload,
	SlaJobRunResultDto,
	SubmitCsatPayload,
	TicketAttachmentDto,
	TicketChecklistItemDto,
	TicketCommentDto,
	TicketContextDeviceDto,
	TicketContextEmployeeDto,
	TicketContextLocationDto,
	TicketDashboardDto,
	TicketDashboardParams,
	TicketDetailDto,
	TicketDto,
	TicketListResponse,
	TicketMyAssetsContextDto,
	TicketQueryParams,
	ToggleTicketChecklistPayload,
	UpdateTicketPayload,
	VersionedTicketPayload
} from '../../domain/ticket.types'
import type { TicketRepository } from '../../domain/repository/TicketRepository'

function buildQueryString(params: Record<string, string | number | undefined>): string {
	const search = new URLSearchParams()
	for (const [key, value] of Object.entries(params)) {
		if (value !== undefined && value !== '') {
			search.set(key, String(value))
		}
	}
	const qs = search.toString()
	return qs ? `?${qs}` : ''
}

function extractData<T>(raw: T | { data: T }): T {
	if (raw && typeof raw === 'object' && 'data' in raw && raw.data !== undefined) {
		return raw.data
	}
	return raw as T
}

function resolveDownloadFilename(
	contentDisposition: string | undefined,
	fallbackName: string
): string {
	if (contentDisposition) {
		const utfMatch = /filename\*=UTF-8''([^;]+)/i.exec(contentDisposition)
		if (utfMatch?.[1]) {
			return decodeURIComponent(utfMatch[1].replace(/["']/g, ''))
		}
		const asciiMatch = /filename=([^;]+)/i.exec(contentDisposition)
		if (asciiMatch?.[1]) {
			return asciiMatch[1].trim().replace(/["']/g, '')
		}
	}
	return fallbackName.trim() || 'adjunto'
}

export class TicketHttpRepository implements TicketRepository {
	async list(params: TicketQueryParams = {}): Promise<TicketListResponse> {
		const qs = buildQueryString({
			view: params.view,
			status: params.status || undefined,
			areaId: params.areaId,
			categoryId: params.categoryId,
			priority: params.priority || undefined,
			slaStatus: params.slaStatus || undefined,
			assignedUnidadId: params.assignedUnidadId,
			assignedToUserId: params.assignedToUserId,
			search: params.search?.trim() || undefined,
			page: params.page,
			pageSize: params.pageSize
		})
		const raw = await fetching<TicketListResponse | TicketDto[]>({
			method: 'GET',
			url: `${TICKETS_URL}${qs}`
		})
		if (Array.isArray(raw)) {
			return {
				data: raw,
				info: {
					total: raw.length,
					page: params.page ?? 1,
					totalPage: 1
				}
			}
		}
		return {
			data: Array.isArray(raw?.data) ? raw.data : [],
			info: raw?.info ?? {
				total: Array.isArray(raw?.data) ? raw.data.length : 0,
				page: params.page ?? 1,
				totalPage: 1
			}
		}
	}

	async getById(id: string): Promise<TicketDetailDto> {
		const raw = await fetching<TicketDetailDto | { data: TicketDetailDto }>({
			method: 'GET',
			url: `${TICKETS_URL}/${encodeURIComponent(id)}`
		})
		const detail = extractData(raw)
		return {
			...detail,
			approvals: Array.isArray(detail?.approvals) ? detail.approvals : [],
			comments: Array.isArray(detail?.comments) ? detail.comments : [],
			attachments: Array.isArray(detail?.attachments) ? detail.attachments : [],
			checklist: Array.isArray(detail?.checklist) ? detail.checklist : [],
			activities: Array.isArray(detail?.activities) ? detail.activities : []
		}
	}

	async create(payload: CreateTicketPayload): Promise<{ message: string; data: TicketDto }> {
		return await fetching({
			method: 'POST',
			url: TICKETS_URL,
			data: payload
		})
	}

	async update(
		id: string,
		payload: UpdateTicketPayload
	): Promise<{ message: string; data: TicketDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${TICKETS_URL}/${encodeURIComponent(id)}`,
			data: payload
		})
	}

	async getDashboard(params: TicketDashboardParams = {}): Promise<TicketDashboardDto> {
		const qs = buildQueryString({
			from: params.from,
			to: params.to,
			areaId: params.areaId,
			assignedUnidadId: params.assignedUnidadId
		})
		const raw = await fetching<TicketDashboardDto | { data: TicketDashboardDto }>({
			method: 'GET',
			url: `${TICKETS_URL}/dashboard${qs}`
		})
		return extractData(raw)
	}

	async runSlaCheck(): Promise<{ message: string; data: SlaJobRunResultDto }> {
		return await fetching({
			method: 'POST',
			url: `${TICKETS_URL}/jobs/run-sla-check`
		})
	}

	async claim(
		id: string,
		payload: VersionedTicketPayload = {}
	): Promise<{ message: string; data: TicketDto }> {
		return await fetching({
			method: 'POST',
			url: `${TICKETS_URL}/${encodeURIComponent(id)}/claim`,
			data: payload
		})
	}

	async assign(
		id: string,
		payload: AssignTicketPayload
	): Promise<{ message: string; data: TicketDto }> {
		return await fetching({
			method: 'POST',
			url: `${TICKETS_URL}/${encodeURIComponent(id)}/assign`,
			data: payload
		})
	}

	async pause(
		id: string,
		payload: PauseTicketPayload = {}
	): Promise<{ message: string; data: TicketDto }> {
		return await fetching({
			method: 'POST',
			url: `${TICKETS_URL}/${encodeURIComponent(id)}/pause`,
			data: payload
		})
	}

	async resume(
		id: string,
		payload: VersionedTicketPayload = {}
	): Promise<{ message: string; data: TicketDto }> {
		return await fetching({
			method: 'POST',
			url: `${TICKETS_URL}/${encodeURIComponent(id)}/resume`,
			data: payload
		})
	}

	async redirect(
		id: string,
		payload: RedirectTicketPayload
	): Promise<{ message: string; data: TicketDto }> {
		return await fetching({
			method: 'POST',
			url: `${TICKETS_URL}/${encodeURIComponent(id)}/redirect`,
			data: payload
		})
	}

	async cancelAndClone(
		id: string,
		payload: CancelAndCloneTicketPayload
	): Promise<{ message: string; data: CancelAndCloneTicketResultDto }> {
		return await fetching({
			method: 'POST',
			url: `${TICKETS_URL}/${encodeURIComponent(id)}/cancel-and-clone`,
			data: payload
		})
	}

	async resolve(
		id: string,
		payload: ResolveTicketPayload
	): Promise<{ message: string; data: TicketDto }> {
		return await fetching({
			method: 'POST',
			url: `${TICKETS_URL}/${encodeURIComponent(id)}/resolve`,
			data: payload
		})
	}

	async reopen(
		id: string,
		payload: ReopenTicketPayload = {}
	): Promise<{ message: string; data: TicketDto }> {
		return await fetching({
			method: 'POST',
			url: `${TICKETS_URL}/${encodeURIComponent(id)}/reopen`,
			data: payload
		})
	}

	async close(
		id: string,
		payload: VersionedTicketPayload = {}
	): Promise<{ message: string; data: TicketDto }> {
		return await fetching({
			method: 'POST',
			url: `${TICKETS_URL}/${encodeURIComponent(id)}/close`,
			data: payload
		})
	}

	async cancel(
		id: string,
		payload: CancelTicketPayload
	): Promise<{ message: string; data: TicketDto }> {
		return await fetching({
			method: 'POST',
			url: `${TICKETS_URL}/${encodeURIComponent(id)}/cancel`,
			data: payload
		})
	}

	async approve(
		id: string,
		payload: ApprovalDecisionPayload = {}
	): Promise<{ message: string; data: TicketDto }> {
		return await fetching({
			method: 'POST',
			url: `${TICKETS_URL}/${encodeURIComponent(id)}/approve`,
			data: payload
		})
	}

	async reject(
		id: string,
		payload: ApprovalDecisionPayload = {}
	): Promise<{ message: string; data: TicketDto }> {
		return await fetching({
			method: 'POST',
			url: `${TICKETS_URL}/${encodeURIComponent(id)}/reject`,
			data: payload
		})
	}

	async submitCsat(
		id: string,
		payload: SubmitCsatPayload
	): Promise<{ message: string; data: TicketDto }> {
		return await fetching({
			method: 'POST',
			url: `${TICKETS_URL}/${encodeURIComponent(id)}/csat`,
			data: payload
		})
	}

	async addComment(
		ticketId: string,
		payload: AddTicketCommentPayload
	): Promise<{ message: string; data: TicketCommentDto }> {
		return await fetching({
			method: 'POST',
			url: `${TICKETS_URL}/${encodeURIComponent(ticketId)}/comments`,
			data: payload
		})
	}

	async uploadAttachment(
		ticketId: string,
		file: File,
		commentId?: string
	): Promise<{ message: string; data: TicketAttachmentDto }> {
		const formData = new FormData()
		formData.append('file', file)
		if (commentId?.trim()) {
			formData.append('commentId', commentId.trim())
		}
		return await fetching({
			method: 'POST',
			url: `${TICKETS_URL}/${encodeURIComponent(ticketId)}/attachments`,
			data: formData,
			headers: {
				'Content-Type': 'multipart/form-data'
			}
		})
	}

	async downloadAttachment(
		ticketId: string,
		attachmentId: string,
		fallbackName = 'adjunto'
	): Promise<void> {
		const response = await api.get(
			`${TICKETS_URL}/${encodeURIComponent(ticketId)}/attachments/${encodeURIComponent(attachmentId)}/download`,
			{
				responseType: 'blob'
			}
		)
		const contentDisposition = response.headers['content-disposition'] as string | undefined
		const filename = resolveDownloadFilename(contentDisposition, fallbackName)
		saveAs(response.data as Blob, filename)
	}

	async toggleChecklistItem(
		ticketId: string,
		itemId: string,
		payload: ToggleTicketChecklistPayload
	): Promise<{ message: string; data: TicketChecklistItemDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${TICKETS_URL}/${encodeURIComponent(ticketId)}/checklist/${encodeURIComponent(itemId)}`,
			data: payload
		})
	}

	async getMyAssetsContext(): Promise<TicketMyAssetsContextDto> {
		const raw = await fetching<TicketMyAssetsContextDto | { data: TicketMyAssetsContextDto }>({
			method: 'GET',
			url: `${TICKETS_URL}/context/my-assets`
		})
		const data = extractData(raw)
		return {
			employee: data?.employee ?? null,
			myDevices: Array.isArray(data?.myDevices) ? data.myDevices : [],
			locationDevices: Array.isArray(data?.locationDevices) ? data.locationDevices : []
		}
	}

	async lookupDevices(params: LookupTicketDevicesParams = {}): Promise<TicketContextDeviceDto[]> {
		const qs = buildQueryString({
			search: params.search?.trim() || undefined,
			employeeId: params.employeeId,
			locationId: params.locationId
		})
		const raw = await fetching<TicketContextDeviceDto[] | { data?: TicketContextDeviceDto[] }>({
			method: 'GET',
			url: `${TICKETS_URL}/context/lookup-devices${qs}`
		})
		if (Array.isArray(raw)) return raw
		return Array.isArray(raw?.data) ? raw.data : []
	}

	async lookupEmployees(search?: string): Promise<TicketContextEmployeeDto[]> {
		const qs = buildQueryString({
			search: search?.trim() || undefined
		})
		const raw = await fetching<
			TicketContextEmployeeDto[] | { data?: TicketContextEmployeeDto[] }
		>({
			method: 'GET',
			url: `${TICKETS_URL}/context/lookup-employees${qs}`
		})
		if (Array.isArray(raw)) return raw
		return Array.isArray(raw?.data) ? raw.data : []
	}

	async lookupLocations(search?: string): Promise<TicketContextLocationDto[]> {
		const qs = buildQueryString({
			search: search?.trim() || undefined
		})
		const raw = await fetching<
			TicketContextLocationDto[] | { data?: TicketContextLocationDto[] }
		>({
			method: 'GET',
			url: `${TICKETS_URL}/context/lookup-locations${qs}`
		})
		if (Array.isArray(raw)) return raw
		return Array.isArray(raw?.data) ? raw.data : []
	}
}
