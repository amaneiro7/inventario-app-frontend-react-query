import { StringValueObject } from '@/entities/shared/domain/value-objects/StringValueObjects'

export class ManualTitle extends StringValueObject {
	static readonly MIN_LENGTH = 3
	static readonly MAX_LENGTH = 200

	constructor(value: string) {
		const trimmed = value.trim()
		super(trimmed)
		if (!ManualTitle.isValid(trimmed)) {
			throw new Error(ManualTitle.invalidMessage(trimmed))
		}
	}

	static isValid(value: string): boolean {
		const len = value.trim().length
		return len >= ManualTitle.MIN_LENGTH && len <= ManualTitle.MAX_LENGTH
	}

	static invalidMessage(_value?: string): string {
		return `El título debe tener entre ${ManualTitle.MIN_LENGTH} y ${ManualTitle.MAX_LENGTH} caracteres.`
	}
}
