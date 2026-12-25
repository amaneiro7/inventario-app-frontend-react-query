import { StringValueObject } from '@/entities/shared/domain/value-objects/StringValueObjects'

export class TodoCommentBody extends StringValueObject {
	constructor(value: string) {
		const trimmed = value.trim()
		super(trimmed)
		if (!TodoCommentBody.isValid(trimmed)) {
			throw new Error(TodoCommentBody.invalidMessage())
		}
	}

	static isValid(value: string): boolean {
		return value.trim().length > 0
	}

	static invalidMessage(): string {
		return 'El comentario no puede estar vacío.'
	}
}
