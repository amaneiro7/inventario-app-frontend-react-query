import { AcceptedNullValueObject } from '@/entities/shared/domain/value-objects/AcceptedNullValueObject'
import { CategoryOptions } from '@/entities/category/domain/entity/CategoryOptions'
import { StatusOptions } from '@/entities/status/status/domain/entity/StatusOptions'
import { DeviceId } from './DeviceId'
import type {  Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import type {  CategoryId } from '@/entities/category/domain/value-object/CategoryId'
import type {  StatusId } from '@/entities/status/status/domain/value-object/StatusId'
import type {  DeviceEmployee } from './DeviceEmployee'
import type {  DeviceLocation } from './DeviceLocation'

export interface ParentDeviceValidationContext {
	categoryId?: Primitives<CategoryId>
	statusId?: Primitives<StatusId>
	employeeId?: Primitives<DeviceEmployee>
	locationId?: Primitives<DeviceLocation>
}

export interface DeviceParentValidationProps {
	value: Primitives<DeviceId> | null
	deviceId?: Primitives<DeviceId>
	categoryId?: Primitives<CategoryId>
	statusId?: Primitives<StatusId>
	employeeId?: Primitives<DeviceEmployee>
	locationId?: Primitives<DeviceLocation>
	parentDevice?: ParentDeviceValidationContext | null
}

const COMPUTER_CATEGORIES: readonly string[] = [
	CategoryOptions.COMPUTER,
	CategoryOptions.SERVER,
	CategoryOptions.LAPTOP,
	CategoryOptions.ALLINONE
]

const PERIPHERAL_CATEGORIES: readonly string[] = [	
	// Pantallas
	CategoryOptions.MONITOR,
	CategoryOptions.TELEVISORES,
	// Impresora Financiera
	CategoryOptions.FINANTIALPRINTER,
	// Impresoras
	CategoryOptions.INKPRINTER,
	CategoryOptions.LASERPRINTER,
	CategoryOptions.MFP,
	// Partes y Piezas
	CategoryOptions.KEYBOARD,
	CategoryOptions.MOUSE,
	CategoryOptions.WEBCAM,
	CategoryOptions.DOCKING,
	CategoryOptions.MIC,
	CategoryOptions.CORNETAS,
	CategoryOptions.LAPIZOPTICO,
	CategoryOptions.CONVERTIDORVGAHDMI,
	CategoryOptions.CABLEUSB,
	CategoryOptions.CAMARAS
]

const BLOCKED_STATUSES: readonly string[] = [
	StatusOptions.INALMACEN,
	StatusOptions.PORDESINCORPORAR,
	StatusOptions.DESINCORPORADO
]

/**
 * @class DeviceParentDevice
 * @extends {AcceptedNullValueObject<Primitives<DeviceId>>}
 * @description Value Object que representa el ID del dispositivo padre (computadora) al que está vinculado un periférico.
 * Valida formato UUID, jerarquía de categorías, estados permitidos y consistencia con el dispositivo padre.
 */
export class DeviceParentDevice extends AcceptedNullValueObject<Primitives<DeviceId>> {
	private static errors = ''

	/**
	 * Crea una instancia de `DeviceParentDevice`.
	 * @param {Primitives<DeviceId> | null} value - El ID del dispositivo padre.
	 * @param {Omit<DeviceParentValidationProps, 'value'>} [context] - Contexto adicional del dispositivo y su padre para validar reglas de negocio.
	 * @throws {Error} Si el valor no es válido según las reglas de negocio.
	 */
	constructor(
		value: Primitives<DeviceId> | null,
		private readonly context: Omit<DeviceParentValidationProps, 'value'> = {}
	) {
		super(value)
		if (!DeviceParentDevice.isValid({ value: this.value, ...this.context })) {
			throw new Error(DeviceParentDevice.invalidMessage())
		}
	}

	/**
	 * Actualiza el mensaje de error estático.
	 * @private
	 * @param {string} error - El mensaje de error a establecer.
	 */
	private static updateError(error: string): void {
		DeviceParentDevice.errors = error
	}

	/**
	 * Obtiene el mensaje de error estático.
	 * @private
	 * @type {string}
	 */
	private static get errorsValue(): string {
		return DeviceParentDevice.errors
	}

	/**
	 * Verifica si la categoría dada está permitida como periférico asignable a una computadora.
	 * @static
	 * @param {Primitives<CategoryId>} [categoryId] - El ID de la categoría del dispositivo.
	 * @returns {boolean} `true` si la categoría corresponde a un periférico permitido.
	 */
	public static isPeripheralCategory(categoryId?: Primitives<CategoryId>): boolean {
		return Boolean(categoryId && PERIPHERAL_CATEGORIES.includes(categoryId))
	}

	/**
	 * Verifica si el estado del dispositivo bloquea la vinculación como equipo padre o periférico.
	 * @static
	 * @param {Primitives<StatusId>} [statusId] - El ID del estado del dispositivo.
	 * @returns {boolean} `true` si el estado está bloqueado para vinculación.
	 */
	public static isBlockedStatus(statusId?: Primitives<StatusId>): boolean {
		return Boolean(statusId && BLOCKED_STATUSES.includes(statusId))
	}

	/**
	 * Valida el dispositivo padre en función del formato UUID y las reglas de consistencia de periféricos.
	 * @static
	 * @param {DeviceParentValidationProps} props - Propiedades y contexto de validación.
	 * @returns {boolean} `true` si el dispositivo padre es válido, `false` en caso contrario.
	 */
	public static isValid({
		value,
		deviceId,
		categoryId,
		statusId,
		employeeId,
		locationId,
		parentDevice
	}: DeviceParentValidationProps): boolean {
		DeviceParentDevice.updateError('')

		if (!value) return true

		try {
			const validatedId = new DeviceId(value)
			if (!validatedId.value) return false
		} catch {
			DeviceParentDevice.updateError('El id del dispositivo padre proporcionado no es válido.')
			return false
		}

		if (deviceId && value === deviceId) {
			DeviceParentDevice.updateError('Un dispositivo no puede ser padre de sí mismo.')
			return false
		}

		if (categoryId) {
			if (COMPUTER_CATEGORIES.includes(categoryId)) {
				DeviceParentDevice.updateError(
					'Una computadora no puede estar asignada como periférico de otro equipo.'
				)
				return false
			}

			if (!PERIPHERAL_CATEGORIES.includes(categoryId)) {
				DeviceParentDevice.updateError(
					'La categoría del dispositivo no está permitida como periférico.'
				)
				return false
			}
		}

		if (statusId && BLOCKED_STATUSES.includes(statusId)) {
			DeviceParentDevice.updateError(
				'Un dispositivo en almacén, por desincorporar o desincorporado no puede estar asignado a una computadora.'
			)
			return false
		}

		if (parentDevice) {
			if (parentDevice.categoryId && !COMPUTER_CATEGORIES.includes(parentDevice.categoryId)) {
				DeviceParentDevice.updateError(
					'El dispositivo padre debe ser una computadora, laptop, servidor o all-in-one.'
				)
				return false
			}

			if (parentDevice.statusId && BLOCKED_STATUSES.includes(parentDevice.statusId)) {
				DeviceParentDevice.updateError(
					'No se pueden asignar periféricos a un equipo en almacén, por desincorporar o desincorporado.'
				)
				return false
			}

			if (
				employeeId !== undefined &&
				parentDevice.employeeId !== undefined &&
				employeeId !== parentDevice.employeeId
			) {
				DeviceParentDevice.updateError(
					'El empleado asignado al periférico debe coincidir con el del equipo padre.'
				)
				return false
			}

			if (
				locationId !== undefined &&
				parentDevice.locationId !== undefined &&
				locationId !== parentDevice.locationId
			) {
				DeviceParentDevice.updateError(
					'La ubicación del periférico debe coincidir con la del equipo padre.'
				)
				return false
			}
		}

		return true
	}

	/**
	 * Obtiene el mensaje de error de validación.
	 * @static
	 * @returns {string} El mensaje de error.
	 */
	public static invalidMessage(): string {
		return DeviceParentDevice.errorsValue
	}
}
