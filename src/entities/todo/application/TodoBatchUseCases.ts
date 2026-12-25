import { type Response } from '@/entities/shared/domain/methods/Response'
import { type TodoRepository } from '../domain/repository/TodoRepository'
import { type BulkTodoJsonPayload, type TodoBatchDto } from '../domain/todo.types'
import { TodoBatchName } from '../domain/value-object/TodoBatchName'
import { TodoBulkDeviceIds } from '../domain/value-object/TodoBulkDeviceIds'

export class TodoBatchGetByCriteria {
	constructor(private readonly repository: TodoRepository) {}

	async search(
		params: { pageNumber?: number; pageSize?: number } = {}
	): Promise<Response<TodoBatchDto>> {
		return await this.repository.listBatches(params)
	}
}

export class TodoBatchGetter {
	constructor(private readonly repository: TodoRepository) {}

	async execute(id: string): Promise<TodoBatchDto> {
		return await this.repository.getBatchById(id)
	}
}

export class TodoBulkCreator {
	constructor(private readonly repository: TodoRepository) {}

	async execute(
		input:
			| { mode: 'json'; payload: BulkTodoJsonPayload }
			| { mode: 'excel'; formData: FormData }
	): Promise<{ message: string; data?: TodoBatchDto }> {
		if (input.mode === 'excel') {
			return await this.repository.createBulkExcel(input.formData)
		}

		const batchName = new TodoBatchName(input.payload.batchName).value
		if (input.payload.titleTemplate.trim().length < 3) {
			throw new Error('La plantilla de título debe tener al menos 3 caracteres.')
		}
		const deviceIds = new TodoBulkDeviceIds(input.payload.deviceIds).value
		return await this.repository.createBulkJson({
			...input.payload,
			batchName,
			titleTemplate: input.payload.titleTemplate.trim(),
			deviceIds
		})
	}
}
