import { StringValueObject } from '@/entities/shared/domain/value-objects/StringValueObjects'

export class KnownErrorResolutionSteps extends StringValueObject {
	static readonly MIN_LENGTH = 5

	constructor(value: string) {
		const trimmed = value.trim()
		super(trimmed)
		if (!KnownErrorResolutionSteps.isValid(trimmed)) {
			throw new Error(KnownErrorResolutionSteps.invalidMessage())
		}
	}

	static isValid(value: string): boolean {
		return value.trim().length >= KnownErrorResolutionSteps.MIN_LENGTH
	}

	static invalidMessage(): string {
		return `Los pasos de resolución deben tener al menos ${KnownErrorResolutionSteps.MIN_LENGTH} caracteres.`
	}
}
