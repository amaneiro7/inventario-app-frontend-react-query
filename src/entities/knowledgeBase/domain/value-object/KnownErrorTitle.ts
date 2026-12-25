import { StringValueObject } from '@/entities/shared/domain/value-objects/StringValueObjects'

export class KnownErrorTitle extends StringValueObject {
	static readonly MIN_LENGTH = 3
	static readonly MAX_LENGTH = 200

	constructor(value: string) {
		const trimmed = value.trim()
		super(trimmed)
		if (!KnownErrorTitle.isValid(trimmed)) {
			throw new Error(KnownErrorTitle.invalidMessage())
		}
	}

	static isValid(value: string): boolean {
		const len = value.trim().length
		return len >= KnownErrorTitle.MIN_LENGTH && len <= KnownErrorTitle.MAX_LENGTH
	}

	static invalidMessage(): string {
		return `El título debe tener entre ${KnownErrorTitle.MIN_LENGTH} y ${KnownErrorTitle.MAX_LENGTH} caracteres.`
	}
}
