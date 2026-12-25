import { StringValueObject } from '@/entities/shared/domain/value-objects/StringValueObjects'

export class TodoTitle extends StringValueObject {
	static readonly MIN_LENGTH = 3

	constructor(value: string) {
		const trimmed = value.trim()
		super(trimmed)
		if (!TodoTitle.isValid(trimmed)) {
			throw new Error(TodoTitle.invalidMessage())
		}
	}

	static isValid(value: string): boolean {
		return value.trim().length >= TodoTitle.MIN_LENGTH
	}

	static invalidMessage(): string {
		return `El título de la tarea debe tener al menos ${TodoTitle.MIN_LENGTH} caracteres.`
	}
}
