import { StringValueObject } from '@/entities/shared/domain/value-objects/StringValueObjects'

export class TicketTitle extends StringValueObject {
	static readonly MIN_LENGTH = 3
	static readonly MAX_LENGTH = 200

	constructor(value: string) {
		const trimmed = value?.trim() ?? ''
		super(trimmed)
		if (!TicketTitle.isValid(trimmed)) {
			throw new Error(TicketTitle.invalidMessage(trimmed))
		}
	}

	static isValid(value: string): boolean {
		const length = value?.trim().length ?? 0
		return length >= TicketTitle.MIN_LENGTH && length <= TicketTitle.MAX_LENGTH
	}

	static invalidMessage(value?: string): string {
		const length = value?.trim().length ?? 0
		if (length < TicketTitle.MIN_LENGTH) {
			return `El título debe tener al menos ${TicketTitle.MIN_LENGTH} caracteres.`
		}
		return `El título no puede superar los ${TicketTitle.MAX_LENGTH} caracteres.`
	}
}
