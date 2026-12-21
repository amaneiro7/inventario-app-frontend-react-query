import { AcceptedNullValueObject } from '@/entities/shared/domain/value-objects/AcceptedNullValueObject'

export class OperatingSystemVersion extends AcceptedNullValueObject<string> {
	static readonly MAX_LENGTH = 50

	constructor(value: string | null) {
		super(value)
		if (!OperatingSystemVersion.isValid(this.value)) {
			throw new Error(OperatingSystemVersion.invalidMessage(this.value))
		}
	}

	public static isValid(value?: string | null): boolean {
		if (value === null || value === undefined || value.trim() === '') {
			return true
		}
		return value.trim().length <= OperatingSystemVersion.MAX_LENGTH
	}

	public static invalidMessage(value?: string | null): string {
		return `La versión "${value ?? ''}" no puede superar los ${OperatingSystemVersion.MAX_LENGTH} caracteres.`
	}
}
