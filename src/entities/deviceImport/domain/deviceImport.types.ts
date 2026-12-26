export const IMPORT_ALIAS_ENTITY_TYPES = [
	'LOCATION',
	'BRAND',
	'MODEL',
	'PROCESSOR',
	'OPERATING_SYSTEM',
	'OPERATING_SYSTEM_ARQ',
	'HARD_DRIVE_CAPACITY',
	'EMPLOYEE'
] as const

export type ImportAliasEntityType = (typeof IMPORT_ALIAS_ENTITY_TYPES)[number]

export const IMPORT_ALIAS_ENTITY_LABELS: Record<ImportAliasEntityType, string> = {
	LOCATION: 'Ubicación',
	BRAND: 'Marca',
	MODEL: 'Modelo',
	PROCESSOR: 'Procesador',
	OPERATING_SYSTEM: 'Sistema Operativo',
	OPERATING_SYSTEM_ARQ: 'Arquitectura S.O.',
	HARD_DRIVE_CAPACITY: 'Capacidad de Disco',
	EMPLOYEE: 'Empleado'
}

export type ImportRowAction = 'CREATE' | 'UPDATE' | 'UNCHANGED' | 'NEEDS_REVIEW'

export const IMPORT_ACTION_LABELS: Record<ImportRowAction, string> = {
	CREATE: 'Crear',
	UPDATE: 'Actualizar',
	UNCHANGED: 'Sin cambios',
	NEEDS_REVIEW: 'Requiere revisión'
}

export interface InlineImportAlias {
	entityType: ImportAliasEntityType
	sourceValue: string
	targetId: string
}

export interface ImportAliasDto {
	id: string
	entityType: ImportAliasEntityType
	sourceValue: string
	normalizedSource?: string
	targetId: string
	targetLabel?: string | null
	createdAt?: string
	updatedAt?: string
}

export interface ImportErrorsSheetSampleDto {
	ip?: string | null
	nombre?: string | null
	error?: string | null
	[key: string]: unknown
}

export interface ImportErrorsSheetDto {
	totalRows: number
	byErrorType: Record<string, number>
	sample: ImportErrorsSheetSampleDto[]
}

export interface ImportDependencySuggestionDto {
	id: string
	label: string
	confidence: number
}

export interface ImportUnresolvedDependencyDto {
	entityType: ImportAliasEntityType
	sourceValue: string
	normalizedSource?: string
	affectedRowsCount: number
	sampleRowNumbers: number[]
	reason: string
	suggestions: ImportDependencySuggestionDto[]
}

export interface ImportItemDiffDto {
	field: string
	oldValue: unknown
	newValue: unknown
	oldLabel?: string | null
	newLabel?: string | null
}

export interface ImportPreviewItemDto {
	rowNumber: number
	action: ImportRowAction
	matchedBy: 'serial' | 'computerName' | null
	existingDeviceId: string | null
	existingVersion?: number | null
	serial?: string | null
	computerName?: string | null
	ipAddress?: string | null
	ubicacion?: string | null
	usuario?: string | null
	diffs: ImportItemDiffDto[]
	reasons: string[]
	warnings: string[]
}

export interface ImportPreviewSummaryDto {
	totalRows: number
	toCreate: number
	toUpdate: number
	unchanged: number
	needsReview: number
	unresolvedDependenciesCount: number
	errorsSheetRows: number
}

export interface DeviceImportPreviewDto {
	sheetName: string
	summary: ImportPreviewSummaryDto
	errorsSheet?: ImportErrorsSheetDto | null
	unresolvedDependencies: ImportUnresolvedDependencyDto[]
	items: ImportPreviewItemDto[]
}

export interface ImportApplySummaryDto {
	totalEvaluated: number
	created: number
	updated: number
	skippedUnchanged: number
	skippedNeedsReview: number
	failed: number
}

export interface ImportApplyFailedRowDto {
	rowNumber: number
	action: ImportRowAction | string
	serial?: string | null
	computerName?: string | null
	error: string
}

export interface ImportApplyAppliedRowDto {
	rowNumber: number
	action: ImportRowAction | string
	serial?: string | null
	computerName?: string | null
	ipAddress?: string | null
	ubicacion?: string | null
	diffs?: ImportItemDiffDto[]
	warnings?: string[]
}

export interface ImportApplyPendingReviewRowDto {
	rowNumber: number
	serial?: string | null
	computerName?: string | null
	ipAddress?: string | null
	ubicacion?: string | null
	reasons: string[]
	warnings?: string[]
}

export interface DeviceImportApplyDto {
	sheetName: string
	persistedAliasesCount: number
	summary: ImportApplySummaryDto
	failed: ImportApplyFailedRowDto[]
	applied?: ImportApplyAppliedRowDto[]
	pendingReview?: ImportApplyPendingReviewRowDto[]
	unresolvedDependencies?: ImportUnresolvedDependencyDto[]
	errorsSheet?: ImportErrorsSheetDto | null
}

export interface PreviewDeviceImportParams {
	file: File
	inlineAliases?: InlineImportAlias[]
	defaultHardDriveTypeId?: string
}

export interface ApplyDeviceImportParams {
	file: File
	inlineAliases?: InlineImportAlias[]
	persistInlineAliases?: boolean
	rowNumbers?: number[]
	defaultHardDriveTypeId?: string
}

export function buildDependencyKey(
	entityType: ImportAliasEntityType,
	normalizedSource: string | undefined,
	fallbackSource = ''
): string {
	return `${entityType}::${normalizedSource ?? fallbackSource.trim().toLowerCase()}`
}

export const IMPORT_DIFF_FIELD_LABELS: Record<string, string> = {
	hardDriveTypeId: 'Tipo de disco',
	hardDriveCapacityId: 'Capacidad de disco',
	memoryRam: 'Memoria RAM',
	memoryRamCapacity: 'RAM total',
	ipAddress: 'Dirección IP',
	macAddress: 'Dirección MAC',
	computerName: 'Nombre de equipo',
	locationId: 'Ubicación',
	employeeId: 'Empleado',
	processorId: 'Procesador',
	operatingSystemId: 'Sistema operativo',
	operatingSystemArqId: 'Arquitectura S.O.',
	statusId: 'Estatus',
	categoryId: 'Categoría',
	brandId: 'Marca',
	modelId: 'Modelo',
	serial: 'Serial',
	activo: 'Activo',
	observation: 'Observación',
	health: 'Salud de disco',
	stockNumber: 'Número de stock'
}

export function formatImportDiffField(field: string): string {
	return IMPORT_DIFF_FIELD_LABELS[field] ?? field
}

export function formatImportDiffValue(
	field: string,
	value: unknown,
	label?: string | null
): string {
	if (label !== undefined && label !== null && label !== '') {
		return label
	}
	if (value === null || value === undefined || value === '') {
		return 'vacío'
	}
	if (typeof value === 'boolean') {
		return value ? 'Sí' : 'No'
	}
	if (Array.isArray(value)) {
		if (
			field === 'memoryRam' &&
			value.length > 0 &&
			value.every(
				v =>
					typeof v === 'number' ||
					(typeof v === 'string' && v.trim() !== '' && !Number.isNaN(Number(v)))
			)
		) {
			const total = value.reduce<number>((sum, v) => sum + Number(v), 0)
			return `${total} GB [${value.join(', ')}]`
		}
		return value.join(', ')
	}
	if (typeof value === 'object') {
		return JSON.stringify(value)
	}
	return String(value)
}
