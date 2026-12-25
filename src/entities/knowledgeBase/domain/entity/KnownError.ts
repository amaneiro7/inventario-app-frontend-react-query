import {
	type KnownErrorFormValues,
	type KnownErrorPayload,
	type KnownErrorSeverity,
	type KnownErrorStatus
} from '../knowledgeBase.types'
import { KnownErrorCode } from '../value-object/KnownErrorCode'
import { KnownErrorOccurrenceCount } from '../value-object/KnownErrorOccurrenceCount'
import { KnownErrorResolutionSteps } from '../value-object/KnownErrorResolutionSteps'
import { KnownErrorSymptoms } from '../value-object/KnownErrorSymptoms'
import { KnownErrorTitle } from '../value-object/KnownErrorTitle'

export class KnownError {
	static readonly TECHNICAL_CODE_MAX_LENGTH = 100

	constructor(
		private readonly code: KnownErrorCode,
		private readonly technicalCode: string | undefined,
		private readonly title: KnownErrorTitle,
		private readonly symptoms: KnownErrorSymptoms,
		private readonly rootCause: string | undefined,
		private readonly resolutionSteps: KnownErrorResolutionSteps,
		private readonly workaround: string | undefined,
		private readonly severity: KnownErrorSeverity,
		private readonly status: KnownErrorStatus,
		private readonly occurrenceCount: KnownErrorOccurrenceCount,
		private readonly categoryIds: string[],
		private readonly modelIds: string[],
		private readonly softwareIds: string[],
		private readonly operatingSystemFamilyIds: string[]
	) {}

	static create(values: KnownErrorFormValues): KnownError {
		const technicalCodeTrimmed = values.technicalCode.trim()
		if (technicalCodeTrimmed.length > KnownError.TECHNICAL_CODE_MAX_LENGTH) {
			throw new Error(
				`El código técnico no puede superar los ${KnownError.TECHNICAL_CODE_MAX_LENGTH} caracteres.`
			)
		}

		return new KnownError(
			new KnownErrorCode(values.code),
			technicalCodeTrimmed || undefined,
			new KnownErrorTitle(values.title),
			new KnownErrorSymptoms(values.symptoms),
			values.rootCause.trim() || undefined,
			new KnownErrorResolutionSteps(values.resolutionSteps),
			values.workaround.trim() || undefined,
			values.severity,
			values.status,
			new KnownErrorOccurrenceCount(values.occurrenceCount),
			Array.from(new Set(values.categoryIds)),
			Array.from(new Set(values.modelIds)),
			Array.from(new Set(values.softwareIds)),
			Array.from(new Set(values.operatingSystemFamilyIds))
		)
	}

	toPrimitives(): KnownErrorPayload {
		const payload: KnownErrorPayload = {
			code: this.code.value,
			title: this.title.value,
			symptoms: this.symptoms.value,
			resolutionSteps: this.resolutionSteps.value,
			severity: this.severity,
			status: this.status,
			occurrenceCount: this.occurrenceCount.value,
			categoryIds: [...this.categoryIds],
			modelIds: [...this.modelIds],
			softwareIds: [...this.softwareIds],
			operatingSystemFamilyIds: [...this.operatingSystemFamilyIds]
		}
		if (this.technicalCode) payload.technicalCode = this.technicalCode
		if (this.rootCause) payload.rootCause = this.rootCause
		if (this.workaround) payload.workaround = this.workaround
		return payload
	}
}
