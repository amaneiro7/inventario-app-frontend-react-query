import { type SoftwareProfileItemPayload } from '../softwareProfile.types'

export class SoftwareProfileItems {
	readonly value: SoftwareProfileItemPayload[]

	constructor(items: SoftwareProfileItemPayload[]) {
		const error = SoftwareProfileItems.validate(items)
		if (error) {
			throw new Error(error)
		}
		this.value = items.map(item => ({
			softwareId: item.softwareId,
			defaultLicenseId: item.defaultLicenseId || null,
			isRequired: Boolean(item.isRequired),
			notes: item.notes?.trim() ? item.notes.trim() : null
		}))
	}

	static validate(items: ReadonlyArray<{ softwareId: string }>): string | null {
		if (items.length === 0) {
			return 'Agrega al menos un programa al perfil estándar.'
		}
		const seenSoftware = new Set<string>()
		for (const item of items) {
			if (!item.softwareId) {
				return 'Todos los programas agregados deben tener un software seleccionado.'
			}
			if (seenSoftware.has(item.softwareId)) {
				return 'No puedes repetir el mismo software dentro de un mismo perfil.'
			}
			seenSoftware.add(item.softwareId)
		}
		return null
	}

	static isValid(items: ReadonlyArray<{ softwareId: string }>): boolean {
		return SoftwareProfileItems.validate(items) === null
	}
}
