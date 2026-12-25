import { StringValueObject } from '@/entities/shared/domain/value-objects/StringValueObjects'

export class SoftwarePublisher extends StringValueObject {
	static readonly MIN_LENGTH = 2
	static readonly MAX_LENGTH = 150

	constructor(value: string) {
		const trimmed = value.trim()
		super(trimmed)
		if (!SoftwarePublisher.isValid(trimmed)) {
			throw new Error(SoftwarePublisher.invalidMessage(trimmed))
		}
	}

	static isValid(value: string): boolean {
		const len = value.trim().length
		return len >= SoftwarePublisher.MIN_LENGTH && len <= SoftwarePublisher.MAX_LENGTH
	}

	static invalidMessage(value: string): string {
		if (value.trim().length < SoftwarePublisher.MIN_LENGTH) {
			return `El fabricante o editor debe tener al menos ${SoftwarePublisher.MIN_LENGTH} caracteres.`
		}
		return `El fabricante o editor no puede superar los ${SoftwarePublisher.MAX_LENGTH} caracteres.`
	}
}
