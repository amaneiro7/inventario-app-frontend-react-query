import { StringValueObject } from '@/entities/shared/domain/value-objects/StringValueObjects'

export class TodoChecklistLabel extends StringValueObject {
	constructor(value: string) {
		const trimmed = value.trim()
		super(trimmed)
		if (!TodoChecklistLabel.isValid(trimmed)) {
			throw new Error(TodoChecklistLabel.invalidMessage())
		}
	}

	static isValid(value: string): boolean {
		return value.trim().length > 0
	}

	static invalidMessage(): string {
		return 'El ítem de checklist no puede estar vacío.'
	}
}
