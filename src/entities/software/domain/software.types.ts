import { type Response } from '@/entities/shared/domain/methods/Response'
import { type BadgeProps } from '@/shared/ui/Badge'

export const SOFTWARE_TYPES = [
	'OFFICE',
	'ANTIVIRUS',
	'ERP',
	'DRIVER',
	'UTILITY',
	'DATABASE',
	'REMOTE_ACCESS',
	'NETWORK',
	'CUSTOM'
] as const

export type SoftwareType = (typeof SOFTWARE_TYPES)[number]

export const SOFTWARE_TYPE_LABELS: Record<SoftwareType, string> = {
	OFFICE: 'Ofimática',
	ANTIVIRUS: 'Antivirus / Seguridad',
	ERP: 'ERP / Gestión',
	DRIVER: 'Controlador (Driver)',
	UTILITY: 'Utilidad',
	DATABASE: 'Base de Datos',
	REMOTE_ACCESS: 'Acceso Remoto',
	NETWORK: 'Red / Conectividad',
	CUSTOM: 'Personalizado'
}

export const SOFTWARE_LICENSE_MODELS = [
	'FREEWARE',
	'OPEN_SOURCE',
	'PERPETUAL',
	'SUBSCRIPTION',
	'OEM',
	'VOLUME'
] as const

export type SoftwareLicenseModel = (typeof SOFTWARE_LICENSE_MODELS)[number]

export const SOFTWARE_LICENSE_MODEL_LABELS: Record<SoftwareLicenseModel, string> = {
	FREEWARE: 'Freeware',
	OPEN_SOURCE: 'Código Abierto',
	PERPETUAL: 'Perpetua',
	SUBSCRIPTION: 'Suscripción',
	OEM: 'OEM (Preinstalada)',
	VOLUME: 'Licencia por Volumen'
}

export const SOFTWARE_APPROVAL_STATUSES = [
	'APPROVED',
	'RESTRICTED',
	'PROHIBITED',
	'DEPRECATED'
] as const

export type SoftwareApprovalStatus = (typeof SOFTWARE_APPROVAL_STATUSES)[number]

export const SOFTWARE_APPROVAL_LABELS: Record<SoftwareApprovalStatus, string> = {
	APPROVED: 'Aprobado',
	RESTRICTED: 'Uso Restringido',
	PROHIBITED: 'Prohibido',
	DEPRECATED: 'Obsoleto'
}

export const SOFTWARE_APPROVAL_BADGE_VARIANT: Record<
	SoftwareApprovalStatus,
	NonNullable<BadgeProps['variant']>
> = {
	APPROVED: 'success-soft',
	RESTRICTED: 'warning-soft',
	PROHIBITED: 'danger-soft',
	DEPRECATED: 'neutral'
}

export const SOFTWARE_LICENSE_STATUSES = ['ACTIVE', 'EXPIRED', 'REVOKED'] as const
export type SoftwareLicenseStatus = (typeof SOFTWARE_LICENSE_STATUSES)[number]

export const SOFTWARE_LICENSE_STATUS_LABELS: Record<SoftwareLicenseStatus, string> = {
	ACTIVE: 'Activa',
	EXPIRED: 'Expirada',
	REVOKED: 'Revocada'
}

export const SOFTWARE_LICENSE_BADGE_VARIANT: Record<
	SoftwareLicenseStatus,
	NonNullable<BadgeProps['variant']>
> = {
	ACTIVE: 'success-soft',
	EXPIRED: 'warning-soft',
	REVOKED: 'danger-soft'
}

export const SOFTWARE_ASSIGNMENT_STATUSES = ['INSTALLED', 'UNINSTALLED', 'REVOKED'] as const
export type SoftwareAssignmentStatus = (typeof SOFTWARE_ASSIGNMENT_STATUSES)[number]

export const SOFTWARE_ASSIGNMENT_STATUS_LABELS: Record<SoftwareAssignmentStatus, string> = {
	INSTALLED: 'Instalado',
	UNINSTALLED: 'Desinstalado',
	REVOKED: 'Revocado'
}

export const SOFTWARE_ASSIGNMENT_BADGE_VARIANT: Record<
	SoftwareAssignmentStatus,
	NonNullable<BadgeProps['variant']>
> = {
	INSTALLED: 'success-soft',
	UNINSTALLED: 'neutral',
	REVOKED: 'danger-soft'
}

export interface SoftwareDto {
	id: string
	name: string
	publisher: string
	softwareType: SoftwareType
	licenseModel: SoftwareLicenseModel
	approvalStatus: SoftwareApprovalStatus
	officialUrl?: string | null
	description?: string | null
	isActive: boolean
	compatibleOsFamilies?: string[]
	createdAt?: string
	updatedAt?: string
}

export interface SoftwarePayload {
	name: string
	publisher: string
	softwareType: SoftwareType
	licenseModel: SoftwareLicenseModel
	approvalStatus?: SoftwareApprovalStatus
	officialUrl?: string | null
	description?: string | null
	isActive?: boolean
	compatibleOsFamilies?: string[]
}

export interface SoftwareFormValues {
	id?: string
	name: string
	publisher: string
	softwareType: SoftwareType
	licenseModel: SoftwareLicenseModel
	approvalStatus: SoftwareApprovalStatus
	officialUrl: string
	description: string
	isActive: boolean
	compatibleOsFamilies: string[]
}

export interface SoftwareLicenseDto {
	id: string
	softwareId: string
	software?: Pick<SoftwareDto, 'id' | 'name' | 'publisher' | 'licenseModel'> | null
	licenseKey?: string | null
	contractCode?: string | null
	totalSeats?: number | null
	usedSeats?: number
	activeAssignmentsCount?: number
	purchaseDate?: string | null
	expirationDate?: string | null
	status: SoftwareLicenseStatus
	notes?: string | null
	createdAt?: string
	updatedAt?: string
}

export interface SoftwareLicensePayload {
	softwareId: string
	licenseKey?: string
	contractCode?: string
	totalSeats?: number | null
	purchaseDate?: string
	expirationDate?: string
	status?: SoftwareLicenseStatus
	notes?: string
}

export interface SoftwareLicenseFormValues {
	id?: string
	softwareId: string
	licenseKey: string
	contractCode: string
	totalSeats: string
	purchaseDate: string
	expirationDate: string
	status: SoftwareLicenseStatus
	notes: string
}

export interface SoftwareAssignmentDto {
	id: string
	softwareId: string
	software?: Pick<SoftwareDto, 'id' | 'name' | 'publisher'> | null
	softwareLicenseId?: string | null
	softwareLicense?: Pick<SoftwareLicenseDto, 'id' | 'contractCode' | 'status'> | null
	deviceId?: string | null
	device?: { id: string; serial?: string | null; activo?: string | null } | null
	employeeId?: string | null
	employee?: {
		id: string
		name?: string | null
		lastName?: string | null
		userName?: string | null
	} | null
	assignedByUserId?: string | null
	assignedByUser?: { id: string; userName?: string | null } | null
	installedVersion?: string | null
	status: SoftwareAssignmentStatus
	notes?: string | null
	assignedAt?: string
	unassignedAt?: string | null
	createdAt?: string
	updatedAt?: string
}

export interface SoftwareAssignmentAssignPayload {
	softwareId: string
	softwareLicenseId?: string | null
	deviceId?: string | null
	employeeId?: string | null
	installedVersion?: string
	notes?: string
}

export interface SoftwareAssignmentUnassignPayload {
	status?: 'UNINSTALLED' | 'REVOKED'
	notes?: string
}

export interface SoftwareAssignmentFormValues {
	softwareId: string
	softwareLicenseId: string
	deviceId: string
	employeeId: string
	installedVersion: string
	notes: string
}

export interface SoftwareQueryParams {
	pageNumber?: number
	pageSize?: number
	search?: string
	softwareType?: string
	licenseModel?: string
	approvalStatus?: string
	status?: string
	softwareId?: string
	deviceId?: string
	employeeId?: string
}

/**
 * Normaliza respuestas paginadas o arreglos planos devueltos por endpoints REST.
 */
export function normalizeListResponse<T>(
	raw: Response<T> | T[] | { data?: T[]; total?: number; page?: number; totalPage?: number }
): Response<T> {
	if (Array.isArray(raw)) {
		return {
			data: raw,
			info: {
				total: raw.length,
				page: 1,
				totalPage: raw.length > 0 ? 1 : 0
			}
		}
	}
	const items = Array.isArray(raw.data) ? raw.data : []
	if ('info' in raw && raw.info) {
		return {
			data: items,
			info: {
				total: raw.info.total ?? items.length,
				page: raw.info.page ?? 1,
				totalPage: raw.info.totalPage ?? (items.length > 0 ? 1 : 0)
			}
		}
	}
	const total = 'total' in raw && typeof raw.total === 'number' ? raw.total : items.length
	const page = 'page' in raw && typeof raw.page === 'number' ? raw.page : 1
	const totalPage =
		'totalPage' in raw && typeof raw.totalPage === 'number'
			? raw.totalPage
			: items.length > 0
				? 1
				: 0
	return {
		data: items,
		info: { total, page, totalPage }
	}
}

export function buildSoftwarePayload(values: SoftwareFormValues): SoftwarePayload {
	const officialUrl = values.officialUrl.trim()
	const description = values.description.trim()
	return {
		name: values.name.trim(),
		publisher: values.publisher.trim(),
		softwareType: values.softwareType,
		licenseModel: values.licenseModel,
		approvalStatus: values.approvalStatus,
		officialUrl: officialUrl ? officialUrl : null,
		description: description ? description : null,
		isActive: values.isActive,
		compatibleOsFamilies: Array.from(new Set(values.compatibleOsFamilies))
	}
}

export function validateSoftwareForm(values: SoftwareFormValues): string | null {
	if (values.name.trim().length < 2) {
		return 'El nombre del software debe tener al menos 2 caracteres.'
	}
	if (values.publisher.trim().length < 2) {
		return 'El fabricante o editor debe tener al menos 2 caracteres.'
	}
	if (values.officialUrl.trim()) {
		try {
			const parsed = new URL(values.officialUrl.trim())
			if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
				return 'La URL oficial debe comenzar por http:// o https://.'
			}
		} catch {
			return 'La URL oficial no tiene un formato válido.'
		}
	}
	return null
}

export function buildLicensePayload(values: SoftwareLicenseFormValues): SoftwareLicensePayload {
	const trimmedSeats = values.totalSeats.trim()
	const totalSeats = trimmedSeats === '' ? null : Number.parseInt(trimmedSeats, 10)
	const payload: SoftwareLicensePayload = {
		softwareId: values.softwareId,
		totalSeats: Number.isNaN(totalSeats) ? null : totalSeats,
		status: values.status
	}
	if (values.licenseKey.trim()) payload.licenseKey = values.licenseKey.trim()
	if (values.contractCode.trim()) payload.contractCode = values.contractCode.trim()
	if (values.purchaseDate.trim()) payload.purchaseDate = values.purchaseDate.trim()
	if (values.expirationDate.trim()) payload.expirationDate = values.expirationDate.trim()
	if (values.notes.trim()) payload.notes = values.notes.trim()
	return payload
}

export function validateLicenseForm(values: SoftwareLicenseFormValues): string | null {
	if (!values.softwareId) {
		return 'Debes seleccionar el software asociado a esta licencia.'
	}
	if (values.totalSeats.trim() !== '') {
		const seats = Number(values.totalSeats.trim())
		if (!Number.isInteger(seats) || seats < 1) {
			return 'La cantidad de puestos debe ser un número entero mayor o igual a 1.'
		}
	}
	if (
		values.purchaseDate &&
		values.expirationDate &&
		values.expirationDate < values.purchaseDate
	) {
		return 'La fecha de expiración no puede ser anterior a la fecha de compra.'
	}
	return null
}

export function buildAssignPayload(
	values: SoftwareAssignmentFormValues
): SoftwareAssignmentAssignPayload {
	const payload: SoftwareAssignmentAssignPayload = {
		softwareId: values.softwareId,
		softwareLicenseId: values.softwareLicenseId || null,
		deviceId: values.deviceId || null,
		employeeId: values.employeeId || null
	}
	if (values.installedVersion.trim()) {
		payload.installedVersion = values.installedVersion.trim()
	}
	if (values.notes.trim()) {
		payload.notes = values.notes.trim()
	}
	return payload
}

export function validateAssignmentForm(values: SoftwareAssignmentFormValues): string | null {
	if (!values.softwareId) {
		return 'Debes seleccionar el software a asignar.'
	}
	if (!values.deviceId && !values.employeeId) {
		return 'Debes vincular al menos un dispositivo o un empleado.'
	}
	return null
}

export function formatIsoDate(value?: string | null): string {
	if (!value) return '—'
	const datePart = value.slice(0, 10)
	if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
		const [year, month, day] = datePart.split('-')
		return `${day}/${month}/${year}`
	}
	const parsed = new Date(value)
	return Number.isNaN(parsed.getTime()) ? '—' : parsed.toLocaleDateString('es-VE')
}

export function resolveAvailableSeatsLabel(license: SoftwareLicenseDto): string {
	if (license.totalSeats === null || license.totalSeats === undefined) {
		return 'Ilimitados'
	}
	const used = license.usedSeats ?? license.activeAssignmentsCount ?? 0
	return `${Math.max(0, license.totalSeats - used)} / ${license.totalSeats}`
}

export interface SoftwareDashboardDto {
	totals: {
		totalSoftware: number
		activeSoftware: number
		totalLicenses: number
		activeLicenses: number
		expiredLicenses: number
		expiringSoon30Days: number
		activeAssignments: number
		totalSeats: number
		usedSeats: number
		availableSeats: number
	}
	licensesByStatus: Array<{ status: string; count: number }>
	expiringLicenses: Array<{
		id: string
		softwareId: string
		softwareName: string
		contractCode: string | null
		expirationDate: string
		totalSeats: number | null
		usedSeats: number
	}>
	topAssignedSoftware: Array<{
		softwareId: string
		softwareName: string
		publisher: string
		activeAssignments: number
	}>
}
