import { StringValueObject } from '@/entities/shared/domain/value-objects/StringValueObjects'

export class KnownErrorSymptoms extends StringValueObject {
	static readonly MIN_LENGTH = 5

	constructor(value: string) {
		const trimmed = value.trim()
		super(trimmed)
		if (!KnownErrorSymptoms.isValid(trimmed)) {
			throw new Error(KnownErrorSymptoms.invalidMessage())
		}
	}

	static isValid(value: string): boolean {
		return value.trim().length >= KnownErrorSymptoms.MIN_LENGTH
	}

	static invalidMessage(): string {
		return `Los síntomas deben tener al menos ${KnownErrorSymptoms.MIN_LENGTH} caracteres.`
	}
}
