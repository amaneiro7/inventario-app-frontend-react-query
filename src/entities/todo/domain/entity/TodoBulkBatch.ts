import {
	parseChecklistLines,
	type BulkTodoFormValues,
	type BulkTodoJsonPayload,
	type TodoPriority
} from '../todo.types'
import { TodoBatchName } from '../value-object/TodoBatchName'
import { TodoBulkDeviceIds } from '../value-object/TodoBulkDeviceIds'

export class TodoBulkBatch {
	constructor(
		private readonly batchName: TodoBatchName,
		private readonly batchDescription: string | undefined,
		private readonly visibility: 'equipo' | 'asignada',
		private readonly priority: TodoPriority,
		private readonly dueDate: string | undefined,
		private readonly unidadId: string | undefined,
		private readonly assignedTo: string | undefined,
		private readonly titleTemplate: string,
		private readonly descriptionTemplate: string | undefined,
		private readonly deviceIds: string[],
		private readonly checklistItems: string[],
		private readonly file: File | null
	) {}

	static create(values: BulkTodoFormValues): TodoBulkBatch {
		const batchName = new TodoBatchName(values.batchName)
		if (values.visibility === 'equipo' && !values.unidadId) {
			throw new Error('Los lotes con visibilidad de equipo requieren seleccionar una unidad.')
		}
		if (values.visibility === 'asignada' && !values.assignedTo && values.mode === 'json') {
			throw new Error('Los lotes asignados requieren seleccionar un responsable.')
		}

		let deviceIds: string[] = []
		if (values.mode === 'json') {
			if (values.titleTemplate.trim().length < 3) {
				throw new Error('La plantilla de título debe tener al menos 3 caracteres.')
			}
			deviceIds = new TodoBulkDeviceIds(values.deviceIds).value
		} else if (!values.file) {
			throw new Error('Adjunta un archivo Excel (.xlsx) para procesar el lote.')
		}

		return new TodoBulkBatch(
			batchName,
			values.batchDescription.trim() || undefined,
			values.visibility,
			values.priority,
			values.dueDate || undefined,
			values.unidadId || undefined,
			values.visibility === 'asignada' ? values.assignedTo || undefined : undefined,
			values.titleTemplate.trim(),
			values.descriptionTemplate.trim() || undefined,
			deviceIds,
			parseChecklistLines(values.checklistItemsText),
			values.file
		)
	}

	toJsonPayload(): BulkTodoJsonPayload {
		return {
			batchName: this.batchName.value,
			batchDescription: this.batchDescription,
			visibility: this.visibility,
			priority: this.priority,
			dueDate: this.dueDate,
			unidadId: this.unidadId,
			assignedTo: this.assignedTo,
			titleTemplate: this.titleTemplate,
			descriptionTemplate: this.descriptionTemplate,
			deviceIds: [...this.deviceIds],
			...(this.checklistItems.length > 0 ? { checklistItems: [...this.checklistItems] } : {})
		}
	}

	toExcelFormData(): FormData {
		const formData = new FormData()
		formData.append('batchName', this.batchName.value)
		if (this.batchDescription) {
			formData.append('batchDescription', this.batchDescription)
		}
		formData.append('visibility', this.visibility)
		formData.append('priority', this.priority)
		if (this.dueDate) {
			formData.append('dueDate', this.dueDate)
		}
		if (this.unidadId) {
			formData.append('unidadId', this.unidadId)
		}
		if (this.visibility === 'asignada' && this.assignedTo) {
			formData.append('assignedTo', this.assignedTo)
		}
		if (this.checklistItems.length > 0) {
			formData.append('checklistItems', JSON.stringify(this.checklistItems))
		}
		if (this.file) {
			formData.append('file', this.file)
		}
		return formData
	}
}
