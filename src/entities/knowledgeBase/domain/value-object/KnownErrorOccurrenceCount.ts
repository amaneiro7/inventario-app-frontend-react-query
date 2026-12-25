export class KnownErrorOccurrenceCount {
	readonly value: number

	constructor(value?: number | string | null) {
		const error = KnownErrorOccurrenceCount.validate(value)
		if (error) {
			throw new Error(error)
		}
		this.value = KnownErrorOccurrenceCount.normalize(value)
	}

	static normalize(value?: number | string | null): number {
		if (value === null || value === undefined) return 0
		if (typeof value === 'string') {
			const trimmed = value.trim()
			return trimmed === '' ? 0 : Number.parseInt(trimmed, 10)
		}
		return value
	}

	static validate(value?: number | string | null): string | null {
		if (value === null || value === undefined) return null
		if (typeof value === 'string' && value.trim() === '') return null
		const count = Number(typeof value === 'string' ? value.trim() : value)
		if (!Number.isInteger(count) || count < 0) {
			return 'El conteo de ocurrencias debe ser un número entero mayor o igual a 0.'
		}
		return null
	}

	static isValid(value?: number | string | null): boolean {
		return KnownErrorOccurrenceCount.validate(value) === null
	}
}
