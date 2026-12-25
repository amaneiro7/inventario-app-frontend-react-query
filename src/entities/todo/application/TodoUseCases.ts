import { type Response } from '@/entities/shared/domain/methods/Response'
import { validateTodoVisibilityRules } from '../domain/entity/Todo'
import { type TodoRepository } from '../domain/repository/TodoRepository'
import {
	type CreateTodoPayload,
	type TodoDto,
	type TodoQueryParams,
	type UpdateTodoPayload
} from '../domain/todo.types'
import { TodoTitle } from '../domain/value-object/TodoTitle'

export class TodoGetByCriteria {
	constructor(private readonly repository: TodoRepository) {}

	async search(params: TodoQueryParams = {}): Promise<Response<TodoDto>> {
		return await this.repository.getAll(params)
	}
}

export class TodoGetter {
	constructor(private readonly repository: TodoRepository) {}

	async execute(id: string): Promise<TodoDto> {
		return await this.repository.getById(id)
	}
}

export class TodoCreator {
	constructor(private readonly repository: TodoRepository) {}

	async create(
		input:
			| { id?: undefined; payload: CreateTodoPayload }
			| { id: string; payload: UpdateTodoPayload }
	): Promise<{ message: string; data?: TodoDto }> {
		if (typeof input.id === 'string') {
			const payload = input.payload
			if (payload.version === undefined) {
				throw new Error('Falta el número de versión para actualizar la tarea.')
			}
			const title = payload.title !== undefined ? new TodoTitle(payload.title).value : undefined
			const isPrivate = payload.visibility === 'privada'
			if (payload.visibility) {
				const visibilityError = validateTodoVisibilityRules({
					visibility: payload.visibility,
					unidadId: payload.unidadId,
					assignedTo: payload.assignedTo
				})
				if (visibilityError) {
					throw new Error(visibilityError)
				}
			}

			const normalized: UpdateTodoPayload = {
				...payload,
				...(title !== undefined ? { title } : {}),
				...(isPrivate ? { unidadId: null, assignedTo: null } : {})
			}
			return await this.repository.update(input.id, normalized)
		}

		const payload = input.payload
		const title = new TodoTitle(payload.title).value
		const visibilityError = validateTodoVisibilityRules({
			visibility: payload.visibility,
			unidadId: payload.unidadId,
			assignedTo: payload.assignedTo
		})
		if (visibilityError) {
			throw new Error(visibilityError)
		}
		const isPrivate = payload.visibility === 'privada'
		const normalized: CreateTodoPayload = {
			...payload,
			title,
			...(isPrivate ? { unidadId: null, assignedTo: null } : {})
		}
		return await this.repository.save(normalized)
	}
}

export class TodoClaimer {
	constructor(private readonly repository: TodoRepository) {}

	async execute({
		id,
		startImmediately = true
	}: {
		id: string
		startImmediately?: boolean
	}): Promise<{ message: string; data?: TodoDto }> {
		return await this.repository.claim(id, { startImmediately })
	}
}

export class TodoDeleter {
	constructor(private readonly repository: TodoRepository) {}

	async execute(id: string): Promise<{ message: string }> {
		return await this.repository.delete(id)
	}
}
