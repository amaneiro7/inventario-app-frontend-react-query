import {
	type BulkTodoJsonPayload,
	type CreateTodoPayload,
	type TodoQueryParams,
	type UpdateTodoPayload
} from '../domain/todo.types'
import { TodoHttpRepository } from './service/TodoHttpRepository'

const todoRepository = new TodoHttpRepository()

/**
 * Fachada de compatibilidad que delega en `TodoHttpRepository`.
 */
export const todoApi = {
	listTodos: (params: TodoQueryParams = {}) => todoRepository.getAll(params),
	getTodoById: (id: string) => todoRepository.getById(id),
	createTodo: (payload: CreateTodoPayload) => todoRepository.save(payload),
	updateTodo: (id: string, payload: UpdateTodoPayload) => todoRepository.update(id, payload),
	claimTodo: (id: string, payload: { startImmediately?: boolean } = {}) =>
		todoRepository.claim(id, payload),
	deleteTodo: (id: string) => todoRepository.delete(id),
	addChecklistItem: (todoId: string, payload: { label: string; position?: number }) =>
		todoRepository.addChecklistItem(todoId, payload),
	updateChecklistItem: (
		todoId: string,
		itemId: string,
		payload: { isCompleted?: boolean; label?: string }
	) => todoRepository.updateChecklistItem(todoId, itemId, payload),
	deleteChecklistItem: (todoId: string, itemId: string) =>
		todoRepository.deleteChecklistItem(todoId, itemId),
	addComment: (todoId: string, body: string) => todoRepository.addComment(todoId, body),
	listBatches: (params: { pageNumber?: number; pageSize?: number } = {}) =>
		todoRepository.listBatches(params),
	getBatchById: (id: string) => todoRepository.getBatchById(id),
	createBulkJson: (payload: BulkTodoJsonPayload) => todoRepository.createBulkJson(payload),
	createBulkExcel: (formData: FormData) => todoRepository.createBulkExcel(formData)
}
