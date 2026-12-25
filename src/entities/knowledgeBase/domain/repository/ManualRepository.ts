import { type Response } from '@/entities/shared/domain/methods/Response'
import {
	type KnowledgeBaseDashboardDto,
	type KnowledgeBaseQueryParams,
	type ManualDto,
	type ManualJsonPayload,
	type ManualStatus
} from '../knowledgeBase.types'

export abstract class ManualRepository {
	abstract getDashboard(): Promise<KnowledgeBaseDashboardDto>
	abstract getAll(params?: KnowledgeBaseQueryParams): Promise<Response<ManualDto>>
	abstract getById(id: string): Promise<ManualDto>
	abstract save(
		body: FormData | ManualJsonPayload
	): Promise<{ message: string; data?: ManualDto }>
	abstract update(
		id: string,
		body: FormData | Partial<ManualJsonPayload>
	): Promise<{ message: string; data?: ManualDto }>
	abstract publish(
		id: string,
		status?: ManualStatus
	): Promise<{ message: string; data?: ManualDto }>
	abstract delete(id: string): Promise<{ message: string }>
	abstract downloadPdf(id: string, fallbackName: string): Promise<void>
}
