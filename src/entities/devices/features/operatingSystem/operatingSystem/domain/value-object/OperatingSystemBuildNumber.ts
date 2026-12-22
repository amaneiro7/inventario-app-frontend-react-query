import { AcceptedNullValueObject } from '@/entities/shared/domain/value-objects/AcceptedNullValueObject'

export class OperatingSystemBuildNumber extends AcceptedNullValueObject<string> {
	static readonly MAX_LENGTH = 50

	constructor(value: string | null) {
		super(value)
		if (!OperatingSystemBuildNumber.isValid(this.value)) {
			throw new Error(OperatingSystemBuildNumber.invalidMessage(this.value))
		}
	}

	public static isValid(value?: string | null): boolean {
		if (value === null || value === undefined || value.trim() === '') {
			return true
		}
		return value.trim().length <= OperatingSystemBuildNumber.MAX_LENGTH
	}

	public static invalidMessage(value?: string | null): string {
		return `El número de compilación "${value ?? ''}" no puede superar los ${OperatingSystemBuildNumber.MAX_LENGTH} caracteres.`
	}
}
