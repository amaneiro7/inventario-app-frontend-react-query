import { StringValueObject } from '@/entities/shared/domain/value-objects/StringValueObjects'

export class OperatingSystemName extends StringValueObject {
	static readonly NAME_MIN_LENGTH = 2
	static readonly NAME_MAX_LENGTH = 100

	constructor(value: string) {
		super(value)
		if (!OperatingSystemName.isValid(value)) {
			throw new Error(OperatingSystemName.invalidMessage(value))
		}
	}

	public static isValid(value?: string | null): boolean {
		const trimmed = value?.trim() ?? ''
		return (
			trimmed.length >= OperatingSystemName.NAME_MIN_LENGTH &&
			trimmed.length <= OperatingSystemName.NAME_MAX_LENGTH
		)
	}

	public static invalidMessage(value?: string | null): string {
		return `El nombre "${value ?? ''}" no es válido. Debe tener entre ${OperatingSystemName.NAME_MIN_LENGTH} y ${OperatingSystemName.NAME_MAX_LENGTH} caracteres.`
	}
}
