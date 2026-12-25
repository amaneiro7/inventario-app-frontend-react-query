import { StringValueObject } from '@/entities/shared/domain/value-objects/StringValueObjects'

export class SoftwareName extends StringValueObject {
	static readonly MIN_LENGTH = 2
	static readonly MAX_LENGTH = 150

	constructor(value: string) {
		const trimmed = value.trim()
		super(trimmed)
		if (!SoftwareName.isValid(trimmed)) {
			throw new Error(SoftwareName.invalidMessage(trimmed))
		}
	}

	static isValid(value: string): boolean {
		const len = value.trim().length
		return len >= SoftwareName.MIN_LENGTH && len <= SoftwareName.MAX_LENGTH
	}

	static invalidMessage(value: string): string {
		if (value.trim().length < SoftwareName.MIN_LENGTH) {
			return `El nombre del software debe tener al menos ${SoftwareName.MIN_LENGTH} caracteres.`
		}
		return `El nombre del software no puede superar los ${SoftwareName.MAX_LENGTH} caracteres.`
	}
}
