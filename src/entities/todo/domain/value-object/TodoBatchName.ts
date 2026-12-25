import { StringValueObject } from '@/entities/shared/domain/value-objects/StringValueObjects'

export class TodoBatchName extends StringValueObject {
	static readonly MIN_LENGTH = 3

	constructor(value: string) {
		const trimmed = value.trim()
		super(trimmed)
		if (!TodoBatchName.isValid(trimmed)) {
			throw new Error(TodoBatchName.invalidMessage())
		}
	}

	static isValid(value: string): boolean {
		return value.trim().length >= TodoBatchName.MIN_LENGTH
	}

	static invalidMessage(): string {
		return `El nombre del lote debe tener al menos ${TodoBatchName.MIN_LENGTH} caracteres.`
	}
}
