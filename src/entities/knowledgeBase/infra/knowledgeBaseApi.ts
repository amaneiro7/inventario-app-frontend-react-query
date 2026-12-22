import { saveAs } from 'file-saver'
import { normalizeListResponse } from '@/entities/software/domain/software.types'
import { type Response } from '@/entities/shared/domain/methods/Response'
import { fetching } from '@/shared/api/api'
import { api } from '@/shared/api/axios.config'
import {
	type KnowledgeBaseDashboardDto,
	type KnowledgeBaseQueryParams,
	type KnownErrorDto,
	type KnownErrorPayload,
	type KnownErrorStatus,
	type ManualDto,
	type ManualJsonPayload,
	type ManualStatus
} from '../domain/knowledgeBase.types'

const MANUALS_URL = 'manuals'
const KNOWN_ERRORS_URL = 'known-errors'

function buildQueryString(params: KnowledgeBaseQueryParams): string {
	const searchParams = new URLSearchParams()
	if (params.pageNumber !== undefined) searchParams.set('pageNumber', String(params.pageNumber))
	if (params.pageSize !== undefined) searchParams.set('pageSize', String(params.pageSize))
	if (params.search?.trim()) {
		searchParams.set('search', params.search.trim())
		searchParams.set('title', params.search.trim())
	}
	if (params.manualType) searchParams.set('manualType', params.manualType)
	if (params.format) searchParams.set('format', params.format)
	if (params.status) searchParams.set('status', params.status)
	if (params.severity) searchParams.set('severity', params.severity)
	const qs = searchParams.toString()
	return qs ? `?${qs}` : ''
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
	const safeBase = fallbackName.replace(/[^a-zA-Z0-9._-]+/g, '-') || 'manual'
	return safeBase.toLowerCase().endsWith('.pdf') ? safeBase : `${safeBase}.pdf`
}

export const knowledgeBaseApi = {
	async getDashboard(): Promise<KnowledgeBaseDashboardDto> {
		return await fetching<KnowledgeBaseDashboardDto>({
			method: 'GET',
			url: 'knowledge-base/dashboard'
		})
	},

	// --- Manuales ---
	async listManuals(params: KnowledgeBaseQueryParams = {}): Promise<Response<ManualDto>> {
		const raw = await fetching<Response<ManualDto> | ManualDto[]>({
			method: 'GET',
			url: `${MANUALS_URL}${buildQueryString(params)}`
		})
		return normalizeListResponse(raw)
	},

	async getManualById(id: string): Promise<ManualDto> {
		return await fetching<ManualDto>({
			method: 'GET',
			url: `${MANUALS_URL}/${encodeURIComponent(id)}`
		})
	},

	async createManual(
		body: FormData | ManualJsonPayload
	): Promise<{ message: string; data?: ManualDto }> {
		return await fetching({
			method: 'POST',
			url: MANUALS_URL,
			data: body,
			headers:
				body instanceof FormData
					? { 'Content-Type': 'multipart/form-data' }
					: undefined
		})
	},

	async updateManual(
		id: string,
		body: FormData | Partial<ManualJsonPayload>
	): Promise<{ message: string; data?: ManualDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${MANUALS_URL}/${encodeURIComponent(id)}`,
			data: body,
			headers:
				body instanceof FormData
					? { 'Content-Type': 'multipart/form-data' }
					: undefined
		})
	},

	async publishManual(
		id: string,
		status: ManualStatus = 'PUBLISHED'
	): Promise<{ message: string; data?: ManualDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${MANUALS_URL}/${encodeURIComponent(id)}/publish`,
			data: { status }
		})
	},

	async deleteManual(id: string): Promise<{ message: string }> {
		return await fetching({
			method: 'DELETE',
			url: `${MANUALS_URL}/${encodeURIComponent(id)}`
		})
	},

	async downloadManualPdf(id: string, fallbackName: string): Promise<void> {
		const response = await api.request<Blob>({
			method: 'GET',
			url: `${MANUALS_URL}/${encodeURIComponent(id)}/download`,
			responseType: 'blob'
		})
		const disposition = response.headers['content-disposition'] as string | undefined
		const filename = resolveDownloadFilename(disposition, fallbackName)
		saveAs(response.data, filename)
	},

	// --- Errores Conocidos ---
	async listKnownErrors(
		params: KnowledgeBaseQueryParams = {}
	): Promise<Response<KnownErrorDto>> {
		const raw = await fetching<Response<KnownErrorDto> | KnownErrorDto[]>({
			method: 'GET',
			url: `${KNOWN_ERRORS_URL}${buildQueryString(params)}`
		})
		return normalizeListResponse(raw)
	},

	async getKnownErrorById(id: string): Promise<KnownErrorDto> {
		return await fetching<KnownErrorDto>({
			method: 'GET',
			url: `${KNOWN_ERRORS_URL}/${encodeURIComponent(id)}`
		})
	},

	async createKnownError(
		payload: KnownErrorPayload
	): Promise<{ message: string; data?: KnownErrorDto }> {
		return await fetching({
			method: 'POST',
			url: KNOWN_ERRORS_URL,
			data: payload
		})
	},

	async updateKnownError(
		id: string,
		payload: Partial<KnownErrorPayload>
	): Promise<{ message: string; data?: KnownErrorDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${KNOWN_ERRORS_URL}/${encodeURIComponent(id)}`,
			data: payload
		})
	},

	async incrementKnownErrorOccurrence(
		id: string
	): Promise<{ message: string; data?: KnownErrorDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${KNOWN_ERRORS_URL}/${encodeURIComponent(id)}`,
			data: { incrementOccurrence: true }
		})
	},

	async verifyKnownError(
		id: string,
		status: KnownErrorStatus = 'ACTIVE'
	): Promise<{ message: string; data?: KnownErrorDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${KNOWN_ERRORS_URL}/${encodeURIComponent(id)}/verify`,
			data: { status }
		})
	},

	async deleteKnownError(id: string): Promise<{ message: string }> {
		return await fetching({
			method: 'DELETE',
			url: `${KNOWN_ERRORS_URL}/${encodeURIComponent(id)}`
		})
	}
}
