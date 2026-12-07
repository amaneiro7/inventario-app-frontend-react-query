import { AcceptedNullValueObject } from '@/entities/shared/domain/value-objects/AcceptedNullValueObject'
import type { Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import type { OperatingSystemId } from '@/entities/devices/features/operatingSystem/operatingSystem/domain/value-object/OperatingSystemId'
import type { OperatingSystemFamilyId } from '@/entities/devices/features/operatingSystem/operatingSystemFamily/domain/value-object/OperatingSystemFamilyId'
import type { StatusId } from '@/entities/status/status/domain/value-object/StatusId'
import type { ComputerHDDCapacity } from './ComputerHDDCapacity'
import { StatusOptions } from '@/entities/status/status/domain/entity/StatusOptions'

export class ComputerOs extends AcceptedNullValueObject<Primitives<OperatingSystemId>> {
	private static errors = ''

	constructor(
		value: Primitives<OperatingSystemId> | null,
		private readonly status: Primitives<StatusId>,
		private readonly hardDriveCapacity: Primitives<ComputerHDDCapacity> | null
	) {
		super(value)
		if (
			!ComputerOs.isEntityValid({
				value: this.value,
				status: this.status,
				hardDriveCapacity: this.hardDriveCapacity
			})
		) {
			throw new Error(ComputerOs.invalidMessage())
		}
	}

	private static updateError(error: string): void {
		ComputerOs.errors = error
	}

	public static invalidMessage(): string {
		return ComputerOs.errors
	}

	/**
	 * Valida el sistema operativo en función del estado del dispositivo y la capacidad del disco duro.
	 * @static
	 * @param {object} props - Propiedades para la validación.
	 * @param {Primitives<OperatingSystemId> | null} [props.value] - El valor del ID del sistema operativo.
	 * @param {Primitives<StatusId>} [props.status] - El ID del estado del dispositivo.
	 * @param {Primitives<ComputerHDDCapacity>} [props.hardDriveCapacity] - La capacidad del disco duro asociada.
	 * @returns {boolean} `true` si el sistema operativo es válido, `false` en caso contrario.
	 */
	public static isEntityValid({
		value,
		status,
		hardDriveCapacity
	}: {
		value?: Primitives<OperatingSystemId> | null
		status?: Primitives<StatusId>
		hardDriveCapacity?: Primitives<ComputerHDDCapacity>
	}): boolean {
		ComputerOs.updateError('')
		if (!status) return true
		switch (status) {
			// Si el equipo esta en uso, a prestamo, contingencia o de guardia el sistema es obligatorio
			case StatusOptions.INUSE:
			case StatusOptions.PRESTAMO:
			case StatusOptions.CONTINGENCIA:
			case StatusOptions.JORNADA:
			case StatusOptions.GUARDIA:
				if (!value) {
					ComputerOs.updateError(
						'Si el equipo está en uso, el sistema operativo es requerido.'
					)
					return false
				}
				break
			// Si el equipo esta no esta en usuo, desincorporado, en almacen o por desincorporar el sistema no es requerido
			case StatusOptions.PORDESINCORPORAR:
			case StatusOptions.DESINCORPORADO:
			case StatusOptions.INALMACEN:
				if (value) {
					ComputerOs.updateError(
						'Si el equipo no está en uso, el sistema operativo no es requerido.'
					)
					return false
				}
				break
			default:
				break
		}

		// Si el equipo no posee disco duro o no esta definido no puede tener sistema operativo
		if (!hardDriveCapacity && value) {
			ComputerOs.updateError(
				'El disco duro no tiene capacidad definida, por lo que no se puede asignar un sistema operativo.'
			)
			return false
		}
		return true
	}

	public static isValid({
		value,
		operatingSystemFamilyId
	}: {
		value?: Primitives<OperatingSystemId> | null
		operatingSystemFamilyId?: Primitives<OperatingSystemFamilyId> | null
	}): boolean {
		ComputerOs.updateError('')

		// Si se seleccionó una familia, seleccionar la versión/SO específico es obligatorio
		if (operatingSystemFamilyId && !value) {
			ComputerOs.updateError(
				'Debe seleccionar la versión del sistema operativo correspondiente a la familia.'
			)
			return false
		}

		// Si no hay familia seleccionada, no puede haber una versión asignada
		if (!operatingSystemFamilyId && value) {
			ComputerOs.updateError(
				'No se puede asignar un sistema operativo sin seleccionar primero una familia.'
			)
			return false
		}

		return true
	}
}
