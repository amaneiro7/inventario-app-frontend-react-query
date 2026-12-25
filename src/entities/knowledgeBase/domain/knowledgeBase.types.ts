import { type BadgeProps } from '@/shared/ui/Badge'
import { KnownError } from './entity/KnownError'
import { Manual, validateManualPdfFile } from './entity/Manual'
import { KnownErrorCode } from './value-object/KnownErrorCode'
import { KnownErrorOccurrenceCount } from './value-object/KnownErrorOccurrenceCount'
import { KnownErrorResolutionSteps } from './value-object/KnownErrorResolutionSteps'
import { KnownErrorSymptoms } from './value-object/KnownErrorSymptoms'
import { KnownErrorTitle } from './value-object/KnownErrorTitle'
import { ManualDocumentVersion } from './value-object/ManualDocumentVersion'
import { ManualSlug } from './value-object/ManualSlug'
import { ManualSummary } from './value-object/ManualSummary'
import { ManualTitle } from './value-object/ManualTitle'

export const MANUAL_TYPES = [
	'INSTALLATION',
	'CONFIGURATION',
	'USER_GUIDE',
	'MAINTENANCE',
	'TROUBLESHOOTING',
	'POLICY'
] as const
export type ManualType = (typeof MANUAL_TYPES)[number]

export const MANUAL_TYPE_LABELS: Record<ManualType, string> = {
	INSTALLATION: 'Instalación',
	CONFIGURATION: 'Configuración',
	USER_GUIDE: 'Guía de Usuario',
	MAINTENANCE: 'Mantenimiento',
	TROUBLESHOOTING: 'Resolución de Fallas',
	POLICY: 'Política / Normativa'
}

export const MANUAL_FORMATS = ['MARKDOWN', 'PDF', 'HYBRID'] as const
export type ManualFormat = (typeof MANUAL_FORMATS)[number]

export const MANUAL_FORMAT_LABELS: Record<ManualFormat, string> = {
	MARKDOWN: 'Markdown',
	PDF: 'Documento PDF',
	HYBRID: 'Híbrido (Markdown + PDF)'
}

export const MANUAL_STATUSES = ['DRAFT', 'PUBLISHED', 'ARCHIVED'] as const
export type ManualStatus = (typeof MANUAL_STATUSES)[number]

export const MANUAL_STATUS_LABELS: Record<ManualStatus, string> = {
	DRAFT: 'Borrador',
	PUBLISHED: 'Publicado',
	ARCHIVED: 'Archivado'
}

export const MANUAL_STATUS_BADGE_VARIANT: Record<
	ManualStatus,
	NonNullable<BadgeProps['variant']>
> = {
	DRAFT: 'warning-soft',
	PUBLISHED: 'success-soft',
	ARCHIVED: 'neutral'
}

export const KNOWN_ERROR_SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as const
export type KnownErrorSeverity = (typeof KNOWN_ERROR_SEVERITIES)[number]

export const KNOWN_ERROR_SEVERITY_LABELS: Record<KnownErrorSeverity, string> = {
	LOW: 'Baja',
	MEDIUM: 'Media',
	HIGH: 'Alta',
	CRITICAL: 'Crítica'
}

export const KNOWN_ERROR_SEVERITY_BADGE_VARIANT: Record<
	KnownErrorSeverity,
	NonNullable<BadgeProps['variant']>
> = {
	LOW: 'neutral',
	MEDIUM: 'info-soft',
	HIGH: 'warning-soft',
	CRITICAL: 'danger-soft'
}

export const KNOWN_ERROR_STATUSES = ['DRAFT', 'ACTIVE', 'MITIGATED', 'OBSOLETE'] as const
export type KnownErrorStatus = (typeof KNOWN_ERROR_STATUSES)[number]

export const KNOWN_ERROR_STATUS_LABELS: Record<KnownErrorStatus, string> = {
	DRAFT: 'Borrador',
	ACTIVE: 'Activo',
	MITIGATED: 'Mitigado',
	OBSOLETE: 'Obsoleto'
}

export const KNOWN_ERROR_STATUS_BADGE_VARIANT: Record<
	KnownErrorStatus,
	NonNullable<BadgeProps['variant']>
> = {
	DRAFT: 'neutral',
	ACTIVE: 'danger-soft',
	MITIGATED: 'success-soft',
	OBSOLETE: 'warning-soft'
}

export interface ManualDto {
	id: string
	title: string
	slug: string
	summary?: string | null
	manualType: ManualType
	format: ManualFormat
	content?: string | null
	documentVersion: string
	status: ManualStatus
	fileName?: string | null
	filePath?: string | null
	fileUrl?: string | null
	mimeType?: string | null
	fileSize?: number | null
	hasFile?: boolean
	categoryIds?: string[]
	modelIds?: string[]
	softwareIds?: string[]
	operatingSystemFamilyIds?: string[]
	createdAt?: string
	updatedAt?: string
}

export interface ManualJsonPayload {
	title: string
	slug?: string
	summary?: string
	manualType: ManualType
	format: ManualFormat
	content?: string
	documentVersion?: string
	status?: ManualStatus
	removeFile?: boolean
	categoryIds: string[]
	modelIds: string[]
	softwareIds: string[]
	operatingSystemFamilyIds: string[]
}

export interface ManualFormValues {
	id?: string
	title: string
	slug: string
	summary: string
	manualType: ManualType
	format: ManualFormat
	content: string
	documentVersion: string
	status: ManualStatus
	file: File | null
	removeFile: boolean
	hasExistingFile: boolean
	existingFileName?: string | null
	categoryIds: string[]
	modelIds: string[]
	softwareIds: string[]
	operatingSystemFamilyIds: string[]
}

export interface KnownErrorDto {
	id: string
	code: string
	technicalCode?: string | null
	title: string
	symptoms: string
	rootCause?: string | null
	resolutionSteps: string
	workaround?: string | null
	severity: KnownErrorSeverity
	status: KnownErrorStatus
	occurrenceCount: number
	categoryIds?: string[]
	modelIds?: string[]
	softwareIds?: string[]
	operatingSystemFamilyIds?: string[]
	createdAt?: string
	updatedAt?: string
}

export interface KnownErrorPayload {
	code: string
	technicalCode?: string
	title: string
	symptoms: string
	rootCause?: string
	resolutionSteps: string
	workaround?: string
	severity: KnownErrorSeverity
	status?: KnownErrorStatus
	occurrenceCount?: number
	incrementOccurrence?: boolean
	categoryIds: string[]
	modelIds: string[]
	softwareIds: string[]
	operatingSystemFamilyIds: string[]
}

export interface KnownErrorFormValues {
	id?: string
	code: string
	technicalCode: string
	title: string
	symptoms: string
	rootCause: string
	resolutionSteps: string
	workaround: string
	severity: KnownErrorSeverity
	status: KnownErrorStatus
	occurrenceCount: string
	categoryIds: string[]
	modelIds: string[]
	softwareIds: string[]
	operatingSystemFamilyIds: string[]
}

export interface KnowledgeBaseQueryParams {
	pageNumber?: number
	pageSize?: number
	search?: string
	manualType?: string
	format?: string
	status?: string
	severity?: string
}

export function hasManualPdf(manual: Pick<ManualDto, 'hasFile' | 'fileName' | 'filePath' | 'fileUrl' | 'fileSize'>): boolean {
	return Boolean(
		manual.hasFile || manual.fileName || manual.filePath || manual.fileUrl || (manual.fileSize ?? 0) > 0
	)
}

export function validateManualPublishRequirements(params: {
	format: ManualFormat
	content?: string | null
	hasPdf: boolean
}): string | null {
	const hasContent = Boolean(params.content && params.content.trim().length > 0)
	if (params.format === 'MARKDOWN' && !hasContent) {
		return 'Un manual en formato Markdown requiere contenido escrito para poder publicarse.'
	}
	if (params.format === 'PDF' && !params.hasPdf) {
		return 'Un manual en formato PDF requiere un archivo PDF adjunto para poder publicarse.'
	}
	if (params.format === 'HYBRID' && (!hasContent || !params.hasPdf)) {
		return 'Un manual en formato Híbrido requiere tanto contenido Markdown como un archivo PDF adjunto.'
	}
	return null
}

export function validateManualForm(values: ManualFormValues): string | null {
	if (!ManualTitle.isValid(values.title)) {
		return ManualTitle.invalidMessage(values.title)
	}
	const slugError = ManualSlug.validate(values.slug)
	if (slugError) return slugError
	const summaryError = ManualSummary.validate(values.summary)
	if (summaryError) return summaryError
	const versionError = ManualDocumentVersion.validate(values.documentVersion)
	if (versionError) return versionError
	const fileError = validateManualPdfFile(values.file)
	if (fileError) return fileError
	if (values.status === 'PUBLISHED') {
		const hasPdf = Boolean(values.file) || (values.hasExistingFile && !values.removeFile)
		const publishError = validateManualPublishRequirements({
			format: values.format,
			content: values.content,
			hasPdf
		})
		if (publishError) return publishError
	}
	return null
}

export function buildManualRequestBody(values: ManualFormValues): FormData | ManualJsonPayload {
	return Manual.create(values).toRequestBody()
}

export function validateKnownErrorForm(values: KnownErrorFormValues): string | null {
	if (!KnownErrorCode.isValid(values.code)) {
		return KnownErrorCode.invalidMessage()
	}
	if (values.technicalCode.trim().length > KnownError.TECHNICAL_CODE_MAX_LENGTH) {
		return `El código técnico no puede superar los ${KnownError.TECHNICAL_CODE_MAX_LENGTH} caracteres.`
	}
	if (!KnownErrorTitle.isValid(values.title)) {
		return KnownErrorTitle.invalidMessage()
	}
	if (!KnownErrorSymptoms.isValid(values.symptoms)) {
		return KnownErrorSymptoms.invalidMessage()
	}
	if (!KnownErrorResolutionSteps.isValid(values.resolutionSteps)) {
		return KnownErrorResolutionSteps.invalidMessage()
	}
	return KnownErrorOccurrenceCount.validate(values.occurrenceCount)
}

export function buildKnownErrorPayload(values: KnownErrorFormValues): KnownErrorPayload {
	return KnownError.create(values).toPrimitives()
}

export interface KnowledgeBaseDashboardDto {
	totals: {
		totalManuals: number
		publishedManuals: number
		draftManuals: number
		archivedManuals: number
		totalKnownErrors: number
		verifiedKnownErrors: number
		unverifiedKnownErrors: number
		totalOccurrences: number
	}
	manualsByStatus: Array<{ key: string; count: number }>
	manualsByFormat: Array<{ key: string; count: number }>
	knownErrorsBySeverity: Array<{ key: string; count: number }>
	knownErrorsByStatus: Array<{ key: string; count: number }>
	topRecurringKnownErrors: Array<{
		id: string
		code: string
		title: string
		severity: string
		status: string
		occurrenceCount: number
	}>
	recentPublishedManuals: Array<{
		id: string
		title: string
		slug: string
		manualType: string
		format: string
		publishedAt: string | null
	}>
}
