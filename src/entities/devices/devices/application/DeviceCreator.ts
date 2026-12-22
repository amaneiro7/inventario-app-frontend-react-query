import { Device } from '../domain/entity/Device'
import { DeviceId } from '../domain/value-object/DeviceId'
import { type EventManager } from '@/entities/shared/domain/Observer/EventManager'
import { type DeviceSaveRepository } from '../domain/repository/DeviceSaveRepository'
import { type Params } from '../domain/dto/Device.dto'
import { DeviceComputer } from '../domain/entity/DeviceComputer'
import { DeviceHardDrive } from '../domain/entity/DeviceHardDrive'
import { DevicePrinter } from '../domain/entity/DevicePrinter'
import { CategoryOptions } from '@/entities/category/domain/entity/CategoryOptions'

/**
 * @class DeviceCreator
 * @description Application service responsible for creating or updating device records.
 * It uses a factory pattern to handle different types of devices (Computer, HardDrive, etc.).
 */
export class DeviceCreator {
	/**
	 * @param {DeviceSaveRepository} repository - The repository for saving/updating device data.
	 * @param {EventManager} events - The event manager to notify about process status (loading, success, error).
	 */
	constructor(
		private readonly repository: DeviceSaveRepository,
		private readonly events: EventManager
	) {}

	/**
	 * @description Creates or updates a device based on the provided parameters.
	 * @param {Params} params - The device data.
	 * @returns {Promise<{ message: string }>} A promise that resolves with a success message.
	 * @throws {Error} Throws an error if the creation/update process fails.
	 */
	async create(params: Params): Promise<{ message: string }> {
		this.events.notify({ type: 'loading' })
		try {
			let device: Device | DeviceComputer | DeviceHardDrive | DevicePrinter

			switch (params.categoryId) {
				// Logica cuando es computadora, laptop, servidor o all in one
				case CategoryOptions.COMPUTER:
				case CategoryOptions.ALLINONE:
				case CategoryOptions.LAPTOP:
				case CategoryOptions.SERVER:
					device = DeviceComputer.create(params)
					break
				// logica cuando es disco duro
				case CategoryOptions.HARDDRIVE:
					device = DeviceHardDrive.create(params)
					break
				// logica cuando es imMpresora laser, de tinta o multofuncional
				case CategoryOptions.MFP:
				case CategoryOptions.LASERPRINTER:
				case CategoryOptions.INKPRINTER:
					device = DevicePrinter.create(params)
					break
				default:
					device = Device.create(params)
			}

			// Crea el payload del device e incluye version para control de concurrencia optimista al actualizar.
			const basePayload = device.toPrimitives()
			const payload =
				params.id && typeof params.version === 'number'
					? { ...basePayload, version: params.version }
					: basePayload
			// Guarda o actualiza el device basado en si existe un ID.
			const result = params.id
				? await this.repository.update({ id: new DeviceId(params.id).value, payload })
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
