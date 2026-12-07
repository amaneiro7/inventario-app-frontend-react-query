import { AcceptedNullValueObject } from '@/entities/shared/domain/value-objects/AcceptedNullValueObject'
import type { Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import type { OperatingSystemId } from '@/entities/devices/features/operatingSystem/operatingSystem/domain/value-object/OperatingSystemId'
import type { OperatingSystemFamilyId } from '@/entities/devices/features/operatingSystem/operatingSystemFamily/domain/value-object/OperatingSystemFamilyId'

export class ComputerOs extends AcceptedNullValueObject<Primitives<OperatingSystemId>> {
	private static errors = ''

	private static updateError(error: string): void {
		ComputerOs.errors = error
	}

	public static invalidMessage(): string {
		return ComputerOs.errors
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
