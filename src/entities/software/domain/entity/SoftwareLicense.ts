import {
	type SoftwareLicensePayload,
	type SoftwareLicenseStatus
} from '../software.types'
import { SoftwareLicenseSeats } from '../value-object/SoftwareLicenseSeats'

export class SoftwareLicense {
	constructor(
		private readonly softwareId: string,
		private readonly totalSeats: SoftwareLicenseSeats,
		private readonly status: SoftwareLicenseStatus | undefined,
		private readonly licenseKey?: string,
		private readonly contractCode?: string,
		private readonly purchaseDate?: string,
		private readonly expirationDate?: string,
		private readonly notes?: string
	) {}

	static create(params: SoftwareLicensePayload): SoftwareLicense {
		if (!params.softwareId?.trim()) {
			throw new Error('Debes seleccionar el software asociado a esta licencia.')
		}
		const purchaseDate = params.purchaseDate?.trim() || undefined
		const expirationDate = params.expirationDate?.trim() || undefined
		if (purchaseDate && expirationDate && expirationDate < purchaseDate) {
			throw new Error('La fecha de expiración no puede ser anterior a la fecha de compra.')
		}

		return new SoftwareLicense(
			params.softwareId.trim(),
			new SoftwareLicenseSeats(params.totalSeats),
			params.status,
			params.licenseKey?.trim() || undefined,
			params.contractCode?.trim() || undefined,
			purchaseDate,
			expirationDate,
			params.notes?.trim() || undefined
		)
	}

	toPrimitives(): SoftwareLicensePayload {
		const payload: SoftwareLicensePayload = {
			softwareId: this.softwareId,
			totalSeats: this.totalSeats.value,
			status: this.status
		}
		if (this.licenseKey) payload.licenseKey = this.licenseKey
		if (this.contractCode) payload.contractCode = this.contractCode
		if (this.purchaseDate) payload.purchaseDate = this.purchaseDate
		if (this.expirationDate) payload.expirationDate = this.expirationDate
		if (this.notes) payload.notes = this.notes
		return payload
	}
}
