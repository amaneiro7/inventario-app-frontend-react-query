import { StringValueObject } from '@/entities/shared/domain/value-objects/StringValueObjects'

export class TicketDescription extends StringValueObject {
	static readonly MIN_LENGTH = 5

	constructor(value: string) {
		const trimmed = value?.trim() ?? ''
		super(trimmed)
		if (!TicketDescription.isValid(trimmed)) {
			throw new Error(TicketDescription.invalidMessage())
		}
	}

	static isValid(value: string): boolean {
		return (value?.trim().length ?? 0) >= TicketDescription.MIN_LENGTH
	}

	static invalidMessage(): string {
		return `La descripción debe tener al menos ${TicketDescription.MIN_LENGTH} caracteres.`
	}
}
