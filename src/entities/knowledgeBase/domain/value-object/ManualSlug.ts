export class ManualSlug {
	static readonly MIN_LENGTH = 3
	static readonly MAX_LENGTH = 220

	readonly value: string | undefined

	constructor(value?: string | null) {
		const error = ManualSlug.validate(value)
		if (error) {
			throw new Error(error)
		}
		const trimmed = value?.trim() ?? ''
		this.value = trimmed.length > 0 ? trimmed : undefined
	}

	static validate(value?: string | null): string | null {
		const trimmed = value?.trim() ?? ''
		if (
			trimmed.length > 0 &&
			(trimmed.length < ManualSlug.MIN_LENGTH || trimmed.length > ManualSlug.MAX_LENGTH)
		) {
			return `El slug debe tener entre ${ManualSlug.MIN_LENGTH} y ${ManualSlug.MAX_LENGTH} caracteres.`
		}
		return null
	}

	static isValid(value?: string | null): boolean {
		return ManualSlug.validate(value) === null
	}
}
