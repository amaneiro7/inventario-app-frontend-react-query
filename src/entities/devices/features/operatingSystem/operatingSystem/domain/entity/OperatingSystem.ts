import { OperatingSystemName } from '../value-object/OperatingSystemName'
import { OperatingSystemBuildNumber } from '../value-object/OperatingSystemBuildNumber'
import { OperatingSystemVersion } from '../value-object/OperatingSystemVersion'
import { OperatingSystemFamilyId } from '../../../operatingSystemFamily/domain/value-object/OperatingSystemFamilyId'
import type { Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import type { OperatingSystemPrimitives } from '../dto/OperatingSystem.dto'

export class OperatingSystem {
	constructor(
		private name: OperatingSystemName,
		private buildNumber: OperatingSystemBuildNumber,
		private version: OperatingSystemVersion,
		private operatingSystemFamilyId: OperatingSystemFamilyId
	) {}

	static create(params: OperatingSystemPrimitives): OperatingSystem {
		return new OperatingSystem(
			new OperatingSystemName(params.name),
			new OperatingSystemBuildNumber(params.buildNumber),
			new OperatingSystemVersion(params.version),
			new OperatingSystemFamilyId(params.operatingSystemFamilyId)
		)
	}

	get nameValue(): Primitives<OperatingSystemName> {
		return this.name.value
	}
	get buildNumberValue(): Primitives<OperatingSystemBuildNumber> {
		return this.buildNumber.value
	}
	get versionValue(): Primitives<OperatingSystemVersion> {
		return this.version.value
	}
	get operatingSystemFamilyIdValue(): Primitives<OperatingSystemFamilyId> {
		return this.operatingSystemFamilyId.value
	}

	toPrimitives(): OperatingSystemPrimitives {
		return {
			name: this.nameValue,
			buildNumber: this.buildNumberValue,
			version: this.versionValue,
			operatingSystemFamilyId: this.operatingSystemFamilyIdValue
		}
	}
}
