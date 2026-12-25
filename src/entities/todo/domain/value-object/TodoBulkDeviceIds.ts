import { MAX_TODO_BULK_ITEMS } from '../todo.types'

export class TodoBulkDeviceIds {
	readonly value: string[]

	constructor(deviceIds: readonly string[]) {
		const error = TodoBulkDeviceIds.validate(deviceIds)
		if (error) {
			throw new Error(error)
		}
		this.value = Array.from(new Set(deviceIds))
	}

	static validate(deviceIds: readonly string[]): string | null {
		if (deviceIds.length === 0) {
			return 'Selecciona al menos un equipo para generar las tareas.'
		}
		if (new Set(deviceIds).size > MAX_TODO_BULK_ITEMS) {
			return `Solo puedes generar un máximo de ${MAX_TODO_BULK_ITEMS} tareas por lote.`
		}
		return null
	}

	static isValid(deviceIds: readonly string[]): boolean {
		return TodoBulkDeviceIds.validate(deviceIds) === null
	}
}
