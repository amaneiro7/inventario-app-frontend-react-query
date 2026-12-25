import { type Response } from '@/entities/shared/domain/methods/Response'
import {
	type BulkTodoJsonPayload,
	type CreateTodoPayload,
	type TodoBatchDto,
	type TodoChecklistItemDto,
	type TodoCommentDto,
	type TodoDto,
	type TodoQueryParams,
	type UpdateTodoPayload
} from '../todo.types'

export abstract class TodoRepository {
	abstract getAll(params?: TodoQueryParams): Promise<Response<TodoDto>>
	abstract getById(id: string): Promise<TodoDto>
	abstract save(payload: CreateTodoPayload): Promise<{ message: string; data?: TodoDto }>
	abstract update(
		id: string,
		payload: UpdateTodoPayload
	): Promise<{ message: string; data?: TodoDto }>
	abstract claim(
		id: string,
		payload?: { startImmediately?: boolean }
	): Promise<{ message: string; data?: TodoDto }>
	abstract delete(id: string): Promise<{ message: string }>
	abstract addChecklistItem(
		todoId: string,
		payload: { label: string; position?: number }
	): Promise<{ message: string; data?: TodoChecklistItemDto }>
	abstract updateChecklistItem(
		todoId: string,
		itemId: string,
		payload: { isCompleted?: boolean; label?: string }
	): Promise<{ message: string; data?: TodoChecklistItemDto }>
	abstract deleteChecklistItem(todoId: string, itemId: string): Promise<{ message: string }>
	abstract addComment(
		todoId: string,
		body: string
	): Promise<{ message: string; data?: TodoCommentDto }>
	abstract listBatches(params?: {
		pageNumber?: number
		pageSize?: number
	}): Promise<Response<TodoBatchDto>>
	abstract getBatchById(id: string): Promise<TodoBatchDto>
	abstract createBulkJson(
		payload: BulkTodoJsonPayload
	): Promise<{ message: string; data?: TodoBatchDto }>
	abstract createBulkExcel(
		formData: FormData
	): Promise<{ message: string; data?: TodoBatchDto }>
}
