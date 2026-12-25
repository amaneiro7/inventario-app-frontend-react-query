import { type Response } from '@/entities/shared/domain/methods/Response'
import {
	type KnowledgeBaseQueryParams,
	type KnownErrorDto,
	type KnownErrorPayload,
	type KnownErrorStatus
} from '../knowledgeBase.types'

export abstract class KnownErrorRepository {
	abstract getAll(params?: KnowledgeBaseQueryParams): Promise<Response<KnownErrorDto>>
	abstract getById(id: string): Promise<KnownErrorDto>
	abstract save(
		payload: KnownErrorPayload
	): Promise<{ message: string; data?: KnownErrorDto }>
	abstract update(
		id: string,
		payload: Partial<KnownErrorPayload>
	): Promise<{ message: string; data?: KnownErrorDto }>
	abstract incrementOccurrence(id: string): Promise<{ message: string; data?: KnownErrorDto }>
	abstract verify(
		id: string,
		status?: KnownErrorStatus
	): Promise<{ message: string; data?: KnownErrorDto }>
	abstract delete(id: string): Promise<{ message: string }>
}
