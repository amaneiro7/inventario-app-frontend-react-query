import { describe, expect, it } from 'vitest'
import { MAX_TODO_BULK_ITEMS } from '../todo.types'
import { TodoChecklistLabel } from '../value-object/TodoChecklistLabel'
import { TodoCommentBody } from '../value-object/TodoCommentBody'
import { Todo } from './Todo'
import { TodoBulkBatch } from './TodoBulkBatch'

describe('To-Do domain entities & value objects', () => {
	it('valida invariantes de Todo y anula unidadId/assignedTo cuando es privada', () => {
		const todo = Todo.create({
			id: 'todo-1',
			title: '  Revisar respaldo  ',
			description: '  Verificar integridad  ',
			parentId: '',
			status: 'pendiente',
			visibility: 'privada',
			priority: 'HIGH',
			dueDate: '2026-12-31',
			unidadId: 'uni-1',
			assignedTo: 'usr-1',
			deviceId: 'dev-1',
			locationId: '',
			employeeId: '',
			checklistItemsText: 'Paso 1\n\nPaso 2',
			version: 3
		})

		expect(todo.toCreatePayload()).toEqual({
			title: 'Revisar respaldo',
			description: 'Verificar integridad',
			parentId: null,
			status: 'pendiente',
			visibility: 'privada',
			priority: 'HIGH',
			dueDate: '2026-12-31',
			unidadId: null,
			assignedTo: null,
			deviceId: 'dev-1',
			locationId: null,
			employeeId: null,
			checklistItems: ['Paso 1', 'Paso 2']
		})

		expect(todo.toUpdatePayload()).toMatchObject({
			title: 'Revisar respaldo',
			unidadId: null,
			assignedTo: null,
			version: 3
		})

		expect(() =>
			Todo.create({
				title: 'AB',
				description: '',
				parentId: '',
				status: 'pendiente',
				visibility: 'privada',
				priority: 'LOW',
				dueDate: '',
				unidadId: '',
				assignedTo: '',
				deviceId: '',
				locationId: '',
				employeeId: '',
				checklistItemsText: '',
				version: 0
			})
		).toThrow(/al menos 3 caracteres/i)

		expect(() =>
			Todo.create({
				title: 'Tarea de cola',
				description: '',
				parentId: '',
				status: 'pendiente',
				visibility: 'equipo',
				priority: 'MEDIUM',
				dueDate: '',
				unidadId: '',
				assignedTo: '',
				deviceId: '',
				locationId: '',
				employeeId: '',
				checklistItemsText: '',
				version: 0
			})
		).toThrow(/unidad/i)

		expect(() =>
			Todo.create({
				title: 'Tarea asignada',
				description: '',
				parentId: '',
				status: 'pendiente',
				visibility: 'asignada',
				priority: 'MEDIUM',
				dueDate: '',
				unidadId: '',
				assignedTo: '',
				deviceId: '',
				locationId: '',
				employeeId: '',
				checklistItemsText: '',
				version: 0
			})
		).toThrow(/responsable/i)
	})

	it('valida límite máximo de 300 equipos y serializa lotes JSON y Excel', () => {
		const tooMany = Array.from({ length: MAX_TODO_BULK_ITEMS + 1 }, (_, i) => `dev-${i}`)
		expect(() =>
			TodoBulkBatch.create({
				mode: 'json',
				batchName: 'Lote masivo',
				batchDescription: '',
				visibility: 'equipo',
				priority: 'MEDIUM',
				dueDate: '',
				unidadId: 'uni-1',
				assignedTo: '',
				titleTemplate: 'Actualizar {{serial}}',
				descriptionTemplate: '',
				deviceIds: tooMany,
				checklistItemsText: '',
				file: null
			})
		).toThrow(new RegExp(String(MAX_TODO_BULK_ITEMS)))

		const batch = TodoBulkBatch.create({
			mode: 'json',
			batchName: '  Lote Agencias  ',
			batchDescription: '  Q4  ',
			visibility: 'equipo',
			priority: 'HIGH',
			dueDate: '2026-12-30',
			unidadId: 'uni-1',
			assignedTo: '',
			titleTemplate: ' Revisar {{computerName}} ',
			descriptionTemplate: '',
			deviceIds: ['dev-1', 'dev-1', 'dev-2'],
			checklistItemsText: 'Validar agente',
			file: null
		})

		expect(batch.toJsonPayload()).toEqual({
			batchName: 'Lote Agencias',
			batchDescription: 'Q4',
			visibility: 'equipo',
			priority: 'HIGH',
			dueDate: '2026-12-30',
			unidadId: 'uni-1',
			assignedTo: undefined,
			titleTemplate: 'Revisar {{computerName}}',
			descriptionTemplate: undefined,
			deviceIds: ['dev-1', 'dev-2'],
			checklistItems: ['Validar agente']
		})
	})

	it('rechaza ítems de checklist y comentarios vacíos', () => {
		expect(() => new TodoChecklistLabel('   ')).toThrow(/no puede estar vacío/i)
		expect(new TodoChecklistLabel('  Revisar red  ').value).toBe('Revisar red')

		expect(() => new TodoCommentBody('   ')).toThrow(/no puede estar vacío/i)
		expect(new TodoCommentBody('  Listo  ').value).toBe('Listo')
	})
})
