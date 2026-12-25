import { type SoftwareProfilePayload } from '../softwareProfile.types'
import { SoftwareProfileItems } from '../value-object/SoftwareProfileItems'
import { SoftwareProfileName } from '../value-object/SoftwareProfileName'

export class SoftwareProfile {
	constructor(
		private readonly name: SoftwareProfileName,
		private readonly description: string | null,
		private readonly isBaseDefault: boolean,
		private readonly isActive: boolean,
		private readonly cargoIds: string[],
		private readonly categoryIds: string[],
		private readonly items: SoftwareProfileItems,
		private readonly version?: number
	) {}

	static create(params: SoftwareProfilePayload): SoftwareProfile {
		const description = params.description?.trim() ? params.description.trim() : null
		return new SoftwareProfile(
			new SoftwareProfileName(params.name),
			description,
			Boolean(params.isBaseDefault),
			params.isActive ?? true,
			Array.from(new Set(params.cargoIds ?? [])),
			Array.from(new Set(params.categoryIds ?? [])),
			new SoftwareProfileItems(params.items),
			params.version
		)
	}

	toPrimitives(includeVersion = false): SoftwareProfilePayload {
		const payload: SoftwareProfilePayload = {
			name: this.name.value,
			description: this.description,
			isBaseDefault: this.isBaseDefault,
			isActive: this.isActive,
			cargoIds: [...this.cargoIds],
			categoryIds: [...this.categoryIds],
			items: this.items.value.map(item => ({ ...item }))
		}
		if (includeVersion && this.version !== undefined) {
			payload.version = this.version
		}
		return payload
	}
}
