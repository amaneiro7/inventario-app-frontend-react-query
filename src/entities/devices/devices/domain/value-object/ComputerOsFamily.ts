import { StatusOptions } from '@/entities/status/status/domain/entity/StatusOptions'
import { AcceptedNullValueObject } from '@/entities/shared/domain/value-objects/AcceptedNullValueObject'
import type { OperatingSystemFamilyId } from '@/entities/devices/features/operatingSystem/operatingSystemFamily/domain/value-object/OperatingSystemFamilyId'
import type { Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import type { StatusId } from '@/entities/status/status/domain/value-object/StatusId'
import type { ComputerHDDCapacity } from './ComputerHDDCapacity'

export class ComputerOsFamily extends AcceptedNullValueObject<Primitives<OperatingSystemFamilyId>> {
	private static errors = ''

	private static updateError(error: string): void {
		ComputerOsFamily.errors = error
	}

	public static invalidMessage(): string {
		return ComputerOsFamily.errors
	}

	public static isValid({
		value,
		status,
		hardDriveCapacity
	}: {
		value?: Primitives<OperatingSystemFamilyId> | null
		status?: Primitives<StatusId>
		hardDriveCapacity?: Primitives<ComputerHDDCapacity> | null
	}): boolean {
		ComputerOsFamily.updateError('')
		if (!status) return true

		switch (status) {
			case StatusOptions.INUSE:
			case StatusOptions.PRESTAMO:
			case StatusOptions.CONTINGENCIA:
			case StatusOptions.JORNADA:
			case StatusOptions.GUARDIA:
				if (!value) {
					ComputerOsFamily.updateError(
						'Si el equipo está en uso, la familia del sistema operativo es requerida.'
					)
					return false
				}
				break
			case StatusOptions.PORDESINCORPORAR:
			case StatusOptions.DESINCORPORADO:
			case StatusOptions.INALMACEN:
				if (value) {
					ComputerOsFamily.updateError(
						'Si el equipo no está en uso, no debe tener asignada una familia de sistema operativo.'
					)
					return false
				}
				break
			default:
				break
		}

		if (!hardDriveCapacity && value) {
			ComputerOsFamily.updateError(
				'El equipo no posee capacidad de disco duro definida, no se puede asignar una familia de sistema operativo.'
			)
			return false
		}

		return true
	}
}
