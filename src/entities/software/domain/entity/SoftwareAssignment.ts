import { type SoftwareAssignmentAssignPayload } from '../software.types'

export class SoftwareAssignment {
	constructor(
		private readonly softwareId: string,
		private readonly softwareLicenseId: string | null,
		private readonly deviceId: string | null,
		private readonly employeeId: string | null,
		private readonly installedVersion?: string,
		private readonly notes?: string
	) {}

	static create(params: SoftwareAssignmentAssignPayload): SoftwareAssignment {
		if (!params.softwareId?.trim()) {
			throw new Error('Debes seleccionar el software a asignar.')
		}
		const deviceId = params.deviceId?.trim() || null
		const employeeId = params.employeeId?.trim() || null
		if (!deviceId && !employeeId) {
			throw new Error('Debes vincular al menos un dispositivo o un empleado.')
		}
		return new SoftwareAssignment(
			params.softwareId.trim(),
			params.softwareLicenseId?.trim() || null,
			deviceId,
			employeeId,
			params.installedVersion?.trim() || undefined,
			params.notes?.trim() || undefined
		)
	}

	toPrimitives(): SoftwareAssignmentAssignPayload {
		const payload: SoftwareAssignmentAssignPayload = {
			softwareId: this.softwareId,
			softwareLicenseId: this.softwareLicenseId,
			deviceId: this.deviceId,
			employeeId: this.employeeId
		}
		if (this.installedVersion) payload.installedVersion = this.installedVersion
		if (this.notes) payload.notes = this.notes
		return payload
	}
}
