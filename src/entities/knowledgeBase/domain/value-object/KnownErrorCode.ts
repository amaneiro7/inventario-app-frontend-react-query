import { StringValueObject } from '@/entities/shared/domain/value-objects/StringValueObjects'

export class KnownErrorCode extends StringValueObject {
	static readonly MIN_LENGTH = 2
	static readonly MAX_LENGTH = 50

	constructor(value: string) {
		const normalized = value.trim().toUpperCase()
		super(normalized)
		if (!KnownErrorCode.isValid(normalized)) {
			throw new Error(KnownErrorCode.invalidMessage())
		}
	}

	static isValid(value: string): boolean {
		const len = value.trim().length
		return len >= KnownErrorCode.MIN_LENGTH && len <= KnownErrorCode.MAX_LENGTH
	}

	static invalidMessage(): string {
		return `El código debe tener entre ${KnownErrorCode.MIN_LENGTH} y ${KnownErrorCode.MAX_LENGTH} caracteres.`
	}
}
