import { InvalidArgumentError } from '@/entities/shared/domain/value-objects/InvalidArgumentError'

export class SiteLongitude {
	private static readonly MIN = -180
	private static readonly MAX = 180
	readonly value: number | null

	constructor(value?: number | string | null) {
		const parsed = SiteLongitude.parse(value)
		if (Number.isNaN(parsed) || (parsed !== null && !SiteLongitude.isInRange(parsed))) {
			throw new InvalidArgumentError(SiteLongitude.invalidMessage())
		}
		this.value = parsed
	}

	static parse(value?: number | string | null): number | null {
		if (value === undefined || value === null) return null
		if (typeof value === 'string') {
			const trimmed = value.trim()
			if (!trimmed) return null
			const num = Number(trimmed)
			return Number.isFinite(num) ? num : Number.NaN
		}
		return Number.isFinite(value) ? value : Number.NaN
	}

	private static isInRange(num: number): boolean {
		return num >= SiteLongitude.MIN && num <= SiteLongitude.MAX
	}

	static isValid(value?: number | string | null): boolean {
		const parsed = SiteLongitude.parse(value)
		if (Number.isNaN(parsed)) return false
		return parsed === null || SiteLongitude.isInRange(parsed)
	}

	static invalidMessage(): string {
		return 'La longitud debe ser un número entre -180 y 180.'
	}
}
