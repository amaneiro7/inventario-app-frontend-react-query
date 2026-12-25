import { describe, expect, it, vi } from 'vitest'
import { BadRequestError } from '@/entities/shared/domain/errors/BadRequestError'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { MAX_TODO_BULK_ITEMS } from '../domain/todo.types'
import { type TodoRepository } from '../domain/repository/TodoRepository'
import { TodoBulkCreator } from './TodoBatchUseCases'
import { TodoChecklistAdder, TodoCommentAdder } from './TodoCollaborationUseCases'
import { TodoCreator } from './TodoUseCases'

function createMockTodoRepository(overrides: Partial<TodoRepository> = {}): TodoRepository {
	return {
		getAll: vi.fn(),
		getById: vi.fn(),
		save: vi.fn().mockResolvedValue({ message: 'Tarea creada' }),
		update: vi.fn().mockResolvedValue({ message: 'Tarea actualizada' }),
		claim: vi.fn(),
		delete: vi.fn(),
		addChecklistItem: vi.fn().mockResolvedValue({ message: 'Item agregado' }),
		updateChecklistItem: vi.fn(),
		deleteChecklistItem: vi.fn(),
		addComment: vi.fn().mockResolvedValue({ message: 'Comentario agregado' }),
		listBatches: vi.fn(),
		getBatchById: vi.fn(),
		createBulkJson: vi.fn().mockResolvedValue({ message: 'Lote creado' }),
		createBulkExcel: vi.fn().mockResolvedValue({ message: 'Lote Excel creado' }),
		...overrides
	}
}

describe('To-Do use cases', () => {
	it('TodoCreator soporta actualización parcial sin title y exige version', async () => {
		const repo = createMockTodoRepository()
		const creator = new TodoCreator(repo)

		await creator.create({
			id: 'todo-1',
			payload: { status: 'completada', version: 2 }
		})

		expect(repo.update).toHaveBeenCalledWith('todo-1', {
			status: 'completada',
			version: 2
		})

		await expect(
			creator.create({
				id: 'todo-1',
				payload: { status: 'completada' } as { status: 'completada'; version: number }
			})
		).rejects.toThrow(/versión/i)
	})

	it('TodoCreator limpia unidadId/assignedTo en privada y preserva errores tipados', async () => {
		const repo = createMockTodoRepository()
		const creator = new TodoCreator(repo)

		await creator.create({
			payload: {
				title: '  Nota personal ',
				visibility: 'privada',
				unidadId: 'uni-1',
				assignedTo: 'usr-1'
			}
		})

		expect(repo.save).toHaveBeenCalledWith({
			title: 'Nota personal',
			visibility: 'privada',
			unidadId: null,
			assignedTo: null
		})

		const conflictCreator = new TodoCreator(
			createMockTodoRepository({
				update: vi.fn().mockRejectedValue(new ConflictError('Conflicto 409'))
			})
		)
		await expect(
			conflictCreator.create({
				id: 'todo-1',
				payload: { status: 'en_progreso', version: 1 }
			})
		).rejects.toBeInstanceOf(ConflictError)

		const forbiddenCreator = new TodoCreator(
			createMockTodoRepository({
				save: vi.fn().mockRejectedValue(new ForbiddenError('Sin permiso 403'))
			})
		)
		await expect(
			forbiddenCreator.create({
				payload: { title: 'Tarea restringida', visibility: 'equipo', unidadId: 'uni-x' }
			})
		).rejects.toBeInstanceOf(ForbiddenError)
	})

	it('TodoChecklistAdder y TodoCommentAdder rechazan texto vacío', async () => {
		const repo = createMockTodoRepository()
		const checklistAdder = new TodoChecklistAdder(repo)
		const commentAdder = new TodoCommentAdder(repo)

		await expect(checklistAdder.execute({ todoId: 't1', label: '   ' })).rejects.toThrow(
			/vacío/i
		)
		await checklistAdder.execute({ todoId: 't1', label: '  Verificar cable  ' })
		expect(repo.addChecklistItem).toHaveBeenCalledWith('t1', { label: 'Verificar cable' })

		await expect(commentAdder.execute({ todoId: 't1', body: '  ' })).rejects.toThrow(/vacío/i)
		await commentAdder.execute({ todoId: 't1', body: '  Avance 50%  ' })
		expect(repo.addComment).toHaveBeenCalledWith('t1', 'Avance 50%')
	})

	it('TodoBulkCreator valida máximo 300 equipos y preserva BadRequestError', async () => {
		const repo = createMockTodoRepository()
		const bulkCreator = new TodoBulkCreator(repo)

		await expect(
			bulkCreator.execute({
				mode: 'json',
				payload: {
					batchName: 'Lote grande',
					titleTemplate: 'Equipo {{serial}}',
					deviceIds: Array.from({ length: MAX_TODO_BULK_ITEMS + 1 }, (_, i) => `d-${i}`)
				}
			})
		).rejects.toThrow(new RegExp(String(MAX_TODO_BULK_ITEMS)))

		const badRequestCreator = new TodoBulkCreator(
			createMockTodoRepository({
				createBulkExcel: vi.fn().mockRejectedValue(new BadRequestError('Excel inválido'))
			})
		)
		await expect(
			badRequestCreator.execute({
				mode: 'excel',
				formData: new FormData()
			})
		).rejects.toBeInstanceOf(BadRequestError)
	})
})
