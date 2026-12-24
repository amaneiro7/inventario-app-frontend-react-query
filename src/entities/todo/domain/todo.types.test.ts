import { describe, expect, it } from 'vitest'
import {
	buildBulkExcelFormData,
	buildBulkJsonPayload,
	buildCreateTodoPayload,
	buildUpdateTodoPayload,
	type BulkTodoFormValues,
	MAX_TODO_BULK_ITEMS,
	type TodoFormValues,
	validateBulkTodoForm,
	validateTodoForm
} from './todo.types'

describe('todo.types helpers', () => {
	it('anula unidadId y assignedTo cuando la visibilidad es privada', () => {
		const values: TodoFormValues = {
			id: 'todo-1',
			title: 'Revisar ticket interno',
			description: 'Nota privada',
			parentId: '',
			status: 'en_progreso',
			visibility: 'privada',
			priority: 'HIGH',
			dueDate: '2026-12-30',
			unidadId: 'uni-1',
			assignedTo: 'usr-1',
			deviceId: '',
			locationId: '',
			employeeId: '',
			checklistItemsText: 'Paso 1\nPaso 2',
			version: 4
		}

		expect(validateTodoForm(values)).toBeNull()
		expect(buildCreateTodoPayload(values)).toMatchObject({
			visibility: 'privada',
			unidadId: null,
			assignedTo: null,
			checklistItems: ['Paso 1', 'Paso 2']
		})
		expect(buildUpdateTodoPayload(values)).toMatchObject({
			visibility: 'privada',
			unidadId: null,
			assignedTo: null,
			version: 4
		})
	})

	it('valida reglas de equipo/asignada y construye payloads bulk JSON y Excel', () => {
		const bulkBase: BulkTodoFormValues = {
			mode: 'json',
			batchName: 'Despliegue Agencias',
			batchDescription: 'Lote Q4',
			visibility: 'equipo',
			priority: 'MEDIUM',
			dueDate: '',
			unidadId: 'uni-1',
			assignedTo: '',
			titleTemplate: 'Actualizar {{computerName}} ({{serial}})',
			descriptionTemplate: '',
			deviceIds: ['dev-1', 'dev-1', 'dev-2'],
			checklistItemsText: 'Validar agente',
			file: null
		}

		expect(validateBulkTodoForm(bulkBase)).toBeNull()
		expect(buildBulkJsonPayload(bulkBase)).toEqual({
			batchName: 'Despliegue Agencias',
			batchDescription: 'Lote Q4',
			visibility: 'equipo',
			priority: 'MEDIUM',
			dueDate: undefined,
			unidadId: 'uni-1',
			assignedTo: undefined,
			titleTemplate: 'Actualizar {{computerName}} ({{serial}})',
			descriptionTemplate: undefined,
			deviceIds: ['dev-1', 'dev-2'],
			checklistItems: ['Validar agente']
		})

		const file = new File(['dummy'], 'lote.xlsx', {
			type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
		})
		const formData = buildBulkExcelFormData({ ...bulkBase, mode: 'excel', file })
		expect(formData.get('batchName')).toBe('Despliegue Agencias')
		expect(formData.get('checklistItems')).toBe('["Validar agente"]')
		expect(formData.get('file')).toBe(file)

		const tooManyDevices = Array.from(
			{ length: MAX_TODO_BULK_ITEMS + 1 },
			(_, idx) => `dev-${idx}`
		)
		expect(
			validateBulkTodoForm({
				...bulkBase,
				deviceIds: tooManyDevices
			})
		).toContain(String(MAX_TODO_BULK_ITEMS))
	})
})
