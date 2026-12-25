export class ManualSummary {
	static readonly MAX_LENGTH = 500

	readonly value: string | undefined

	constructor(value?: string | null) {
		const error = ManualSummary.validate(value)
		if (error) {
			throw new Error(error)
		}
		const trimmed = value?.trim() ?? ''
		this.value = trimmed.length > 0 ? trimmed : undefined
	}

	static validate(value?: string | null): string | null {
		if ((value?.trim().length ?? 0) > ManualSummary.MAX_LENGTH) {
			return `El resumen no puede superar los ${ManualSummary.MAX_LENGTH} caracteres.`
		}
		return null
	}

	static isValid(value?: string | null): boolean {
		return ManualSummary.validate(value) === null
	}
}
