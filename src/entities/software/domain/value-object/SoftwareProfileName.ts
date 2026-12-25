import { StringValueObject } from '@/entities/shared/domain/value-objects/StringValueObjects'

export class SoftwareProfileName extends StringValueObject {
	static readonly MIN_LENGTH = 2
	static readonly MAX_LENGTH = 150

	constructor(value: string) {
		const trimmed = value.trim()
		super(trimmed)
		if (!SoftwareProfileName.isValid(trimmed)) {
			throw new Error(SoftwareProfileName.invalidMessage(trimmed))
		}
	}

	static isValid(value: string): boolean {
		const len = value.trim().length
		return len >= SoftwareProfileName.MIN_LENGTH && len <= SoftwareProfileName.MAX_LENGTH
	}

	static invalidMessage(value: string): string {
		if (value.trim().length < SoftwareProfileName.MIN_LENGTH) {
			return `El nombre del perfil estándar debe tener al menos ${SoftwareProfileName.MIN_LENGTH} caracteres.`
		}
		return `El nombre del perfil estándar no puede superar los ${SoftwareProfileName.MAX_LENGTH} caracteres.`
	}
}
