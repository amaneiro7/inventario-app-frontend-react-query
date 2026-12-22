import { type BadgeProps } from '@/shared/ui/Badge'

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
	const titleLen = values.title.trim().length
	if (titleLen < 3 || titleLen > 200) {
		return 'El título debe tener entre 3 y 200 caracteres.'
	}
	const slugTrimmed = values.slug.trim()
	if (slugTrimmed.length > 0 && (slugTrimmed.length < 3 || slugTrimmed.length > 220)) {
		return 'El slug debe tener entre 3 y 220 caracteres.'
	}
	if (values.summary.trim().length > 500) {
		return 'El resumen no puede superar los 500 caracteres.'
	}
	const versionLen = values.documentVersion.trim().length
	if (versionLen > 0 && versionLen > 30) {
		return 'La versión del documento no puede superar los 30 caracteres.'
	}
	if (values.file) {
		const isPdfMime = values.file.type === 'application/pdf' || values.file.type === ''
		const isPdfName = values.file.name.toLowerCase().endsWith('.pdf')
		if (!isPdfMime || !isPdfName) {
			return 'El archivo adjunto debe ser un documento PDF válido (.pdf).'
		}
	}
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
	const categoryIds = Array.from(new Set(values.categoryIds))
	const modelIds = Array.from(new Set(values.modelIds))
	const softwareIds = Array.from(new Set(values.softwareIds))
	const operatingSystemFamilyIds = Array.from(new Set(values.operatingSystemFamilyIds))
	const documentVersion = values.documentVersion.trim() || '1.0'

	if (values.file) {
		const formData = new FormData()
		formData.append('title', values.title.trim())
		if (values.slug.trim()) formData.append('slug', values.slug.trim())
		if (values.summary.trim()) formData.append('summary', values.summary.trim())
		formData.append('manualType', values.manualType)
		formData.append('format', values.format)
		if (values.content.trim()) formData.append('content', values.content)
		formData.append('documentVersion', documentVersion)
		formData.append('status', values.status)
		if (values.id) {
			formData.append('removeFile', values.removeFile ? 'true' : 'false')
		}
		formData.append('categoryIds', JSON.stringify(categoryIds))
		formData.append('modelIds', JSON.stringify(modelIds))
		formData.append('softwareIds', JSON.stringify(softwareIds))
		formData.append('operatingSystemFamilyIds', JSON.stringify(operatingSystemFamilyIds))
		formData.append('file', values.file)
		return formData
	}

	const payload: ManualJsonPayload = {
		title: values.title.trim(),
		manualType: values.manualType,
		format: values.format,
		documentVersion,
		status: values.status,
		categoryIds,
		modelIds,
		softwareIds,
		operatingSystemFamilyIds
	}
	if (values.slug.trim()) payload.slug = values.slug.trim()
	if (values.summary.trim()) payload.summary = values.summary.trim()
	if (values.content.trim()) payload.content = values.content
	if (values.id && values.removeFile) payload.removeFile = true
	return payload
}

export function validateKnownErrorForm(values: KnownErrorFormValues): string | null {
	const codeLen = values.code.trim().length
	if (codeLen < 2 || codeLen > 50) {
		return 'El código debe tener entre 2 y 50 caracteres.'
	}
	if (values.technicalCode.trim().length > 100) {
		return 'El código técnico no puede superar los 100 caracteres.'
	}
	const titleLen = values.title.trim().length
	if (titleLen < 3 || titleLen > 200) {
		return 'El título debe tener entre 3 y 200 caracteres.'
	}
	if (values.symptoms.trim().length < 5) {
		return 'Los síntomas deben tener al menos 5 caracteres.'
	}
	if (values.resolutionSteps.trim().length < 5) {
		return 'Los pasos de resolución deben tener al menos 5 caracteres.'
	}
	if (values.occurrenceCount.trim() !== '') {
		const count = Number(values.occurrenceCount.trim())
		if (!Number.isInteger(count) || count < 0) {
			return 'El conteo de ocurrencias debe ser un número entero mayor o igual a 0.'
		}
	}
	return null
}

export function buildKnownErrorPayload(values: KnownErrorFormValues): KnownErrorPayload {
	const countTrimmed = values.occurrenceCount.trim()
	const payload: KnownErrorPayload = {
		code: values.code.trim().toUpperCase(),
		title: values.title.trim(),
		symptoms: values.symptoms.trim(),
		resolutionSteps: values.resolutionSteps.trim(),
		severity: values.severity,
		status: values.status,
		occurrenceCount: countTrimmed === '' ? 0 : Number.parseInt(countTrimmed, 10),
		categoryIds: Array.from(new Set(values.categoryIds)),
		modelIds: Array.from(new Set(values.modelIds)),
		softwareIds: Array.from(new Set(values.softwareIds)),
		operatingSystemFamilyIds: Array.from(new Set(values.operatingSystemFamilyIds))
	}
	if (values.technicalCode.trim()) payload.technicalCode = values.technicalCode.trim()
	if (values.rootCause.trim()) payload.rootCause = values.rootCause.trim()
	if (values.workaround.trim()) payload.workaround = values.workaround.trim()
	return payload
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
