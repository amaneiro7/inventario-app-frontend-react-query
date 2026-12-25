import { type Response } from '@/entities/shared/domain/methods/Response'
import { normalizeListResponse } from '@/entities/software/domain/software.types'
import { fetching } from '@/shared/api/api'
import { KNOWN_ERRORS_URL } from '../../domain/entity/baseUrl'
import {
	type KnowledgeBaseQueryParams,
	type KnownErrorDto,
	type KnownErrorPayload,
	type KnownErrorStatus
} from '../../domain/knowledgeBase.types'
import { type KnownErrorRepository } from '../../domain/repository/KnownErrorRepository'
import { buildKnowledgeBaseQueryString } from './buildKnowledgeBaseQueryString'

export class KnownErrorHttpRepository implements KnownErrorRepository {
	async getAll(params: KnowledgeBaseQueryParams = {}): Promise<Response<KnownErrorDto>> {
		const raw = await fetching<Response<KnownErrorDto> | KnownErrorDto[]>({
			method: 'GET',
			url: `${KNOWN_ERRORS_URL}${buildKnowledgeBaseQueryString(params)}`
		})
		return normalizeListResponse(raw)
	}

	async getById(id: string): Promise<KnownErrorDto> {
		return await fetching<KnownErrorDto>({
			method: 'GET',
			url: `${KNOWN_ERRORS_URL}/${encodeURIComponent(id)}`
		})
	}

	async save(
		payload: KnownErrorPayload
	): Promise<{ message: string; data?: KnownErrorDto }> {
		return await fetching({
			method: 'POST',
			url: KNOWN_ERRORS_URL,
			data: payload
		})
	}

	async update(
		id: string,
		payload: Partial<KnownErrorPayload>
	): Promise<{ message: string; data?: KnownErrorDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${KNOWN_ERRORS_URL}/${encodeURIComponent(id)}`,
			data: payload
		})
	}

	async incrementOccurrence(id: string): Promise<{ message: string; data?: KnownErrorDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${KNOWN_ERRORS_URL}/${encodeURIComponent(id)}`,
			data: { incrementOccurrence: true }
		})
	}

	async verify(
		id: string,
		status: KnownErrorStatus = 'ACTIVE'
	): Promise<{ message: string; data?: KnownErrorDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${KNOWN_ERRORS_URL}/${encodeURIComponent(id)}/verify`,
			data: { status }
		})
	}

	async delete(id: string): Promise<{ message: string }> {
		return await fetching({
			method: 'DELETE',
			url: `${KNOWN_ERRORS_URL}/${encodeURIComponent(id)}`
		})
	}
}
