import { type Response } from '@/entities/shared/domain/methods/Response'
import { type BadgeProps } from '@/shared/ui/Badge'
import { Software } from './entity/Software'
import { SoftwareAssignment } from './entity/SoftwareAssignment'
import { SoftwareLicense } from './entity/SoftwareLicense'
import { SoftwareLicenseSeats } from './value-object/SoftwareLicenseSeats'
import { SoftwareName } from './value-object/SoftwareName'
import { SoftwareOfficialUrl } from './value-object/SoftwareOfficialUrl'
import { SoftwarePublisher } from './value-object/SoftwarePublisher'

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
	return Software.create({
		name: values.name,
		publisher: values.publisher,
		softwareType: values.softwareType,
		licenseModel: values.licenseModel,
		approvalStatus: values.approvalStatus,
		officialUrl: values.officialUrl,
		description: values.description,
		isActive: values.isActive,
		compatibleOsFamilies: values.compatibleOsFamilies
	}).toPrimitives()
}

export function validateSoftwareForm(values: SoftwareFormValues): string | null {
	if (!SoftwareName.isValid(values.name)) {
		return SoftwareName.invalidMessage(values.name)
	}
	if (!SoftwarePublisher.isValid(values.publisher)) {
		return SoftwarePublisher.invalidMessage(values.publisher)
	}
	return SoftwareOfficialUrl.validate(values.officialUrl)
}

export function buildLicensePayload(values: SoftwareLicenseFormValues): SoftwareLicensePayload {
	return SoftwareLicense.create({
		softwareId: values.softwareId,
		totalSeats: SoftwareLicenseSeats.normalize(values.totalSeats),
		status: values.status,
		licenseKey: values.licenseKey,
		contractCode: values.contractCode,
		purchaseDate: values.purchaseDate,
		expirationDate: values.expirationDate,
		notes: values.notes
	}).toPrimitives()
}

export function validateLicenseForm(values: SoftwareLicenseFormValues): string | null {
	if (!values.softwareId) {
		return 'Debes seleccionar el software asociado a esta licencia.'
	}
	const seatsError = SoftwareLicenseSeats.validate(values.totalSeats)
	if (seatsError) {
		return seatsError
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
	return SoftwareAssignment.create({
		softwareId: values.softwareId,
		softwareLicenseId: values.softwareLicenseId || null,
		deviceId: values.deviceId || null,
		employeeId: values.employeeId || null,
		installedVersion: values.installedVersion,
		notes: values.notes
	}).toPrimitives()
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

export interface PendingDeviceSoftwareTargetDto {
	id: string
	name: string
	publisher: string
	softwareType: SoftwareType
	approvalStatus: SoftwareApprovalStatus
}

export interface PendingSoftwareDeviceDto {
	id: string
	serial: string
	activo: string | null
	statusId: string
	statusName: string
	categoryId: string
	categoryName: string
	brandName: string
	modelName: string
	computerName: string | null
	ipAddress: string | null
	locationId: string | null
	locationName: string | null
	siteName: string | null
	employeeId: string | null
	employeeName: string | null
	employeeUserName: string | null
	createdAt: string
	updatedAt: string
}

export interface PendingSoftwareDevicesQueryParams {
	softwareType?: SoftwareType
	softwareId?: string
	categoryIds?: string
	statusIds?: string
	locationId?: string
	search?: string
	page?: number
	pageSize?: number
}

export interface PendingSoftwareDevicesResponse {
	data: PendingSoftwareDeviceDto[]
	total: number
	page: number
	pageSize: number
	totalPages: number
	availableTargetSoftware: PendingDeviceSoftwareTargetDto[]
}
