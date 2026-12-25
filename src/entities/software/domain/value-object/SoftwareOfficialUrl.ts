export class SoftwareOfficialUrl {
	readonly value: string | null

	constructor(value?: string | null) {
		const normalized = value?.trim() || null
		const error = SoftwareOfficialUrl.validate(normalized)
		if (error) {
			throw new Error(error)
		}
		this.value = normalized
	}

	static validate(value?: string | null): string | null {
		const trimmed = value?.trim() ?? ''
		if (!trimmed) return null
		try {
			const parsed = new URL(trimmed)
			if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
				return 'La URL oficial debe comenzar por http:// o https://.'
			}
		} catch {
			return 'La URL oficial no tiene un formato válido.'
		}
		return null
	}

	static isValid(value?: string | null): boolean {
		return SoftwareOfficialUrl.validate(value) === null
	}

	static invalidMessage(value?: string | null): string {
		return SoftwareOfficialUrl.validate(value) ?? ''
	}
}
