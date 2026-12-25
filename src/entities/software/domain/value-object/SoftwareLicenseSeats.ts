export class SoftwareLicenseSeats {
	readonly value: number | null

	constructor(value?: number | string | null) {
		const error = SoftwareLicenseSeats.validate(value)
		if (error) {
			throw new Error(error)
		}
		this.value = SoftwareLicenseSeats.normalize(value)
	}

	static normalize(value?: number | string | null): number | null {
		if (value === null || value === undefined) return null
		if (typeof value === 'string') {
			const trimmed = value.trim()
			if (trimmed === '') return null
			const parsed = Number(trimmed)
			return Number.isNaN(parsed) ? Number.NaN : parsed
		}
		return value
	}

	static validate(value?: number | string | null): string | null {
		if (value === null || value === undefined) return null
		if (typeof value === 'string' && value.trim() === '') return null
		const parsed = Number(typeof value === 'string' ? value.trim() : value)
		if (!Number.isInteger(parsed) || parsed < 1) {
			return 'La cantidad de puestos debe ser un número entero mayor o igual a 1.'
		}
		return null
	}

	static isValid(value?: number | string | null): boolean {
		return SoftwareLicenseSeats.validate(value) === null
	}
}
