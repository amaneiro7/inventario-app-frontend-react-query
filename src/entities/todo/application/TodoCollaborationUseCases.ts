import { type TodoRepository } from '../domain/repository/TodoRepository'
import { type TodoChecklistItemDto, type TodoCommentDto } from '../domain/todo.types'
import { TodoChecklistLabel } from '../domain/value-object/TodoChecklistLabel'
import { TodoCommentBody } from '../domain/value-object/TodoCommentBody'

export class TodoChecklistAdder {
	constructor(private readonly repository: TodoRepository) {}

	async execute({
		todoId,
		label,
		position
	}: {
		todoId: string
		label: string
		position?: number
	}): Promise<{ message: string; data?: TodoChecklistItemDto }> {
		const validLabel = new TodoChecklistLabel(label).value
		return await this.repository.addChecklistItem(todoId, {
			label: validLabel,
			...(position !== undefined ? { position } : {})
		})
	}
}

export class TodoChecklistUpdater {
	constructor(private readonly repository: TodoRepository) {}

	async execute({
		todoId,
		itemId,
		isCompleted,
		label
	}: {
		todoId: string
		itemId: string
		isCompleted?: boolean
		label?: string
	}): Promise<{ message: string; data?: TodoChecklistItemDto }> {
		const validLabel = label !== undefined ? new TodoChecklistLabel(label).value : undefined
		return await this.repository.updateChecklistItem(todoId, itemId, {
			isCompleted,
			label: validLabel
		})
	}
}

export class TodoChecklistDeleter {
	constructor(private readonly repository: TodoRepository) {}

	async execute({
		todoId,
		itemId
	}: {
		todoId: string
		itemId: string
	}): Promise<{ message: string }> {
		return await this.repository.deleteChecklistItem(todoId, itemId)
	}
}

export class TodoCommentAdder {
	constructor(private readonly repository: TodoRepository) {}

	async execute({
		todoId,
		body
	}: {
		todoId: string
		body: string
	}): Promise<{ message: string; data?: TodoCommentDto }> {
		const validBody = new TodoCommentBody(body).value
		return await this.repository.addComment(todoId, validBody)
	}
}
