import { InvalidArgumentError } from '@/entities/shared/domain/value-objects/InvalidArgumentError'

export class SiteLatitude {
	private static readonly MIN = -90
	private static readonly MAX = 90
	readonly value: number | null

	constructor(value?: number | string | null) {
		const parsed = SiteLatitude.parse(value)
		if (Number.isNaN(parsed) || (parsed !== null && !SiteLatitude.isInRange(parsed))) {
			throw new InvalidArgumentError(SiteLatitude.invalidMessage())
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
		return num >= SiteLatitude.MIN && num <= SiteLatitude.MAX
	}

	static isValid(value?: number | string | null): boolean {
		const parsed = SiteLatitude.parse(value)
		if (Number.isNaN(parsed)) return false
		return parsed === null || SiteLatitude.isInRange(parsed)
	}

	static invalidMessage(): string {
		return 'La latitud debe ser un número entre -90 y 90.'
	}
}
