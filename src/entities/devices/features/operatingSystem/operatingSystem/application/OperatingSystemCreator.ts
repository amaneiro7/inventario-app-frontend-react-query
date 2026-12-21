import { OperatingSystem } from '../domain/entity/OperatingSystem'
import { OperatingSystemId } from '../domain/value-object/OperatingSystemId'
import type { EventManager } from '@/entities/shared/domain/Observer/EventManager'
import type { OperatingSystemSaveRepository } from '../domain/repository/OperatingSystemSaveRepository'
import type { OperatingSystemParams } from '../domain/dto/OperatingSystem.dto'

/**
 * @class OperatingSystemCreator
 * @description Clase de caso de uso para crear o actualizar entidades `OperatingSystem`.
 * Orquesta la lógica de negocio para persistir una versión de sistema operativo y notificar eventos.
 */
export class OperatingSystemCreator {
	/**
	 * Crea una instancia de `OperatingSystemCreator`.
	 * @param {OperatingSystemSaveRepository} repository - El repositorio para guardar o actualizar el sistema operativo.
	 * @param {EventManager} events - El gestor de eventos para notificar el estado de la operación.
	 */
	constructor(
		readonly repository: OperatingSystemSaveRepository,
		private readonly events: EventManager
	) {}

	/**
	 * Ejecuta la creación o actualización de una versión de sistema operativo.
	 * Si `params.id` está presente, actualiza la versión existente; de lo contrario, crea una nueva.
	 * Notifica el estado de la operación a través del gestor de eventos.
	 * @param {OperatingSystemParams} params - Los parámetros del sistema operativo a crear o actualizar.
	 * @returns {Promise<{ message: string }>} Una promesa que se resuelve con un mensaje de éxito.
	 * @throws {Error} Si ocurre un error durante la operación, se notifica y se lanza una excepción.
	 */
	async create(params: OperatingSystemParams) {
		this.events.notify({ type: 'loading' })
		try {
			const payload = OperatingSystem.create(params).toPrimitives()
			// Guarda o actualiza el sistema operativo basado en si existe un ID.
			const result = params.id
				? await this.repository.update({
						id: new OperatingSystemId(params.id).value,
						payload
					})
				: await this.repository.save({ payload })
			this.events.notify({ type: 'success', message: result.message })
			return result
		} catch (error) {
			// Notifica el error y lanza una excepción.
			const errorMessage = `${error}`
			this.events.notify({ type: 'error', message: errorMessage })
			throw error
		}
	}
}
