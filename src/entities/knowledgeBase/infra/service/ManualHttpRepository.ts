import { saveAs } from 'file-saver'
import { type Response } from '@/entities/shared/domain/methods/Response'
import { normalizeListResponse } from '@/entities/software/domain/software.types'
import { fetching } from '@/shared/api/api'
import { api } from '@/shared/api/axios.config'
import { KB_DASHBOARD_URL, MANUALS_URL } from '../../domain/entity/baseUrl'
import {
	type KnowledgeBaseDashboardDto,
	type KnowledgeBaseQueryParams,
	type ManualDto,
	type ManualJsonPayload,
	type ManualStatus
} from '../../domain/knowledgeBase.types'
import { type ManualRepository } from '../../domain/repository/ManualRepository'
import { buildKnowledgeBaseQueryString } from './buildKnowledgeBaseQueryString'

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

export class ManualHttpRepository implements ManualRepository {
	async getDashboard(): Promise<KnowledgeBaseDashboardDto> {
		return await fetching<KnowledgeBaseDashboardDto>({
			method: 'GET',
			url: KB_DASHBOARD_URL
		})
	}

	async getAll(params: KnowledgeBaseQueryParams = {}): Promise<Response<ManualDto>> {
		const raw = await fetching<Response<ManualDto> | ManualDto[]>({
			method: 'GET',
			url: `${MANUALS_URL}${buildKnowledgeBaseQueryString(params)}`
		})
		return normalizeListResponse(raw)
	}

	async getById(id: string): Promise<ManualDto> {
		return await fetching<ManualDto>({
			method: 'GET',
			url: `${MANUALS_URL}/${encodeURIComponent(id)}`
		})
	}

	async save(
		body: FormData | ManualJsonPayload
	): Promise<{ message: string; data?: ManualDto }> {
		return await fetching({
			method: 'POST',
			url: MANUALS_URL,
			data: body,
			headers:
				body instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined
		})
	}

	async update(
		id: string,
		body: FormData | Partial<ManualJsonPayload>
	): Promise<{ message: string; data?: ManualDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${MANUALS_URL}/${encodeURIComponent(id)}`,
			data: body,
			headers:
				body instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : undefined
		})
	}

	async publish(
		id: string,
		status: ManualStatus = 'PUBLISHED'
	): Promise<{ message: string; data?: ManualDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${MANUALS_URL}/${encodeURIComponent(id)}/publish`,
			data: { status }
		})
	}

	async delete(id: string): Promise<{ message: string }> {
		return await fetching({
			method: 'DELETE',
			url: `${MANUALS_URL}/${encodeURIComponent(id)}`
		})
	}

	async downloadPdf(id: string, fallbackName: string): Promise<void> {
		const response = await api.request<Blob>({
			method: 'GET',
			url: `${MANUALS_URL}/${encodeURIComponent(id)}/download`,
			responseType: 'blob'
		})
		const disposition = response.headers['content-disposition'] as string | undefined
		const filename = resolveDownloadFilename(disposition, fallbackName)
		saveAs(response.data, filename)
	}
}
