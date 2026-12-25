export class ManualDocumentVersion {
	static readonly DEFAULT_VERSION = '1.0'
	static readonly MAX_LENGTH = 30

	readonly value: string

	constructor(value?: string | null) {
		const error = ManualDocumentVersion.validate(value)
		if (error) {
			throw new Error(error)
		}
		const trimmed = value?.trim() ?? ''
		this.value = trimmed || ManualDocumentVersion.DEFAULT_VERSION
	}

	static validate(value?: string | null): string | null {
		const len = value?.trim().length ?? 0
		if (len > 0 && len > ManualDocumentVersion.MAX_LENGTH) {
			return `La versión del documento no puede superar los ${ManualDocumentVersion.MAX_LENGTH} caracteres.`
		}
		return null
	}

	static isValid(value?: string | null): boolean {
		return ManualDocumentVersion.validate(value) === null
	}
}
