import {
	type SoftwareApprovalStatus,
	type SoftwareLicenseModel,
	type SoftwarePayload,
	type SoftwareType
} from '../software.types'
import { SoftwareName } from '../value-object/SoftwareName'
import { SoftwareOfficialUrl } from '../value-object/SoftwareOfficialUrl'
import { SoftwarePublisher } from '../value-object/SoftwarePublisher'

export class Software {
	constructor(
		private readonly name: SoftwareName,
		private readonly publisher: SoftwarePublisher,
		private readonly softwareType: SoftwareType,
		private readonly licenseModel: SoftwareLicenseModel,
		private readonly approvalStatus: SoftwareApprovalStatus | undefined,
		private readonly officialUrl: SoftwareOfficialUrl,
		private readonly description: string | null,
		private readonly isActive: boolean,
		private readonly compatibleOsFamilies: string[]
	) {}

	static create(params: SoftwarePayload): Software {
		const description = params.description?.trim() ? params.description.trim() : null
		return new Software(
			new SoftwareName(params.name),
			new SoftwarePublisher(params.publisher),
			params.softwareType,
			params.licenseModel,
			params.approvalStatus,
			new SoftwareOfficialUrl(params.officialUrl),
			description,
			params.isActive ?? true,
			Array.from(new Set(params.compatibleOsFamilies ?? []))
		)
	}

	toPrimitives(): SoftwarePayload {
		return {
			name: this.name.value,
			publisher: this.publisher.value,
			softwareType: this.softwareType,
			licenseModel: this.licenseModel,
			approvalStatus: this.approvalStatus,
			officialUrl: this.officialUrl.value,
			description: this.description,
			isActive: this.isActive,
			compatibleOsFamilies: [...this.compatibleOsFamilies]
		}
	}
}
