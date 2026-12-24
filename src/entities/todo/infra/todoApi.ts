import { Criteria } from '@/entities/shared/domain/criteria/Criteria'
import { type FiltersPrimitives } from '@/entities/shared/domain/criteria/Filter'
import { Operator } from '@/entities/shared/domain/criteria/FilterOperators'
import { type Response } from '@/entities/shared/domain/methods/Response'
import { normalizeListResponse } from '@/entities/software/domain/software.types'
import { fetching } from '@/shared/api/api'
import {
	type BulkTodoJsonPayload,
	type CreateTodoPayload,
	type TodoBatchDto,
	type TodoChecklistItemDto,
	type TodoCommentDto,
	type TodoDto,
	type TodoQueryParams,
	type UpdateTodoPayload
} from '../domain/todo.types'

const TODOS_URL = 'todos'

export const todoApi = {
	async listTodos(params: TodoQueryParams = {}): Promise<Response<TodoDto>> {
		const filters: FiltersPrimitives[] = []
		if (params.search?.trim()) {
			filters.push({
				field: 'title',
				operator: Operator.CONTAINS,
				value: params.search.trim()
			})
		}
		if (params.status) {
			filters.push({ field: 'status', operator: Operator.EQUAL, value: params.status })
		}
		if (params.visibility) {
			filters.push({
				field: 'visibility',
				operator: Operator.EQUAL,
				value: params.visibility
			})
		}
		if (params.priority) {
			filters.push({ field: 'priority', operator: Operator.EQUAL, value: params.priority })
		}
		if (params.unidadId) {
			filters.push({ field: 'unidadId', operator: Operator.EQUAL, value: params.unidadId })
		}
		if (params.assignedTo) {
			filters.push({
				field: 'assignedTo',
				operator: Operator.EQUAL,
				value: params.assignedTo
			})
		}
		if (params.deviceId) {
			filters.push({ field: 'deviceId', operator: Operator.EQUAL, value: params.deviceId })
		}
		if (params.locationId) {
			filters.push({
				field: 'locationId',
				operator: Operator.EQUAL,
				value: params.locationId
			})
		}
		if (params.employeeId) {
			filters.push({
				field: 'employeeId',
				operator: Operator.EQUAL,
				value: params.employeeId
			})
		}
		if (params.batchId) {
			filters.push({ field: 'batchId', operator: Operator.EQUAL, value: params.batchId })
		}

		const criteria = Criteria.fromValues(
			filters,
			undefined,
			undefined,
			params.pageSize ?? 25,
			params.pageNumber ?? 1
		)
		const qs = criteria.buildQuery(criteria)
		const raw = await fetching<Response<TodoDto> | TodoDto[]>({
			method: 'GET',
			url: `${TODOS_URL}${qs ? `?${qs}` : ''}`
		})
		return normalizeListResponse(raw)
	},

	async getTodoById(id: string): Promise<TodoDto> {
		return await fetching<TodoDto>({
			method: 'GET',
			url: `${TODOS_URL}/${encodeURIComponent(id)}`
		})
	},

	async createTodo(payload: CreateTodoPayload): Promise<{ message: string; data?: TodoDto }> {
		return await fetching({
			method: 'POST',
			url: TODOS_URL,
			data: payload
		})
	},

	async updateTodo(
		id: string,
		payload: UpdateTodoPayload
	): Promise<{ message: string; data?: TodoDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${TODOS_URL}/${encodeURIComponent(id)}`,
			data: payload
		})
	},

	async claimTodo(
		id: string,
		payload: { startImmediately?: boolean } = {}
	): Promise<{ message: string; data?: TodoDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${TODOS_URL}/${encodeURIComponent(id)}/claim`,
			data: payload
		})
	},

	async deleteTodo(id: string): Promise<{ message: string }> {
		return await fetching({
			method: 'DELETE',
			url: `${TODOS_URL}/${encodeURIComponent(id)}`
		})
	},

	// --- Checklist ---
	async addChecklistItem(
		todoId: string,
		payload: { label: string; position?: number }
	): Promise<{ message: string; data?: TodoChecklistItemDto }> {
		return await fetching({
			method: 'POST',
			url: `${TODOS_URL}/${encodeURIComponent(todoId)}/checklist`,
			data: payload
		})
	},

	async updateChecklistItem(
		todoId: string,
		itemId: string,
		payload: { isCompleted?: boolean; label?: string }
	): Promise<{ message: string; data?: TodoChecklistItemDto }> {
		return await fetching({
			method: 'PATCH',
			url: `${TODOS_URL}/${encodeURIComponent(todoId)}/checklist/${encodeURIComponent(itemId)}`,
			data: payload
		})
	},

	async deleteChecklistItem(todoId: string, itemId: string): Promise<{ message: string }> {
		return await fetching({
			method: 'DELETE',
			url: `${TODOS_URL}/${encodeURIComponent(todoId)}/checklist/${encodeURIComponent(itemId)}`
		})
	},

	// --- Comentarios ---
	async addComment(
		todoId: string,
		body: string
	): Promise<{ message: string; data?: TodoCommentDto }> {
		return await fetching({
			method: 'POST',
			url: `${TODOS_URL}/${encodeURIComponent(todoId)}/comments`,
			data: { body }
		})
	},

	// --- Lotes Masivos ---
	async listBatches(params: { pageNumber?: number; pageSize?: number } = {}): Promise<
		Response<TodoBatchDto>
	> {
		const criteria = Criteria.fromValues(
			[],
			undefined,
			undefined,
			params.pageSize ?? 25,
			params.pageNumber ?? 1
		)
		const qs = criteria.buildQuery(criteria)
		const raw = await fetching<Response<TodoBatchDto> | TodoBatchDto[]>({
			method: 'GET',
			url: `${TODOS_URL}/batches${qs ? `?${qs}` : ''}`
		})
		return normalizeListResponse(raw)
	},

	async getBatchById(id: string): Promise<TodoBatchDto> {
		return await fetching<TodoBatchDto>({
			method: 'GET',
			url: `${TODOS_URL}/batches/${encodeURIComponent(id)}`
		})
	},

	async createBulkJson(
		payload: BulkTodoJsonPayload
	): Promise<{ message: string; data?: TodoBatchDto }> {
		return await fetching({
			method: 'POST',
			url: `${TODOS_URL}/bulk`,
			data: payload
		})
	},

	async createBulkExcel(
		formData: FormData
	): Promise<{ message: string; data?: TodoBatchDto }> {
		return await fetching({
			method: 'POST',
			url: `${TODOS_URL}/bulk`,
			data: formData,
			headers: {
				'Content-Type': 'multipart/form-data'
			}
		})
	}
}
