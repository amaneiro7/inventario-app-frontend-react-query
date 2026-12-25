import { type SoftwareDto, type SoftwareLicenseDto } from './software.types'
import { SoftwareProfile } from './entity/SoftwareProfile'
import { SoftwareProfileItems } from './value-object/SoftwareProfileItems'
import { SoftwareProfileName } from './value-object/SoftwareProfileName'

export interface SoftwareProfileItemDto {
	id: string
	profileId: string
	softwareId: string
	defaultLicenseId: string | null
	isRequired: boolean
	notes: string | null
	software?: Pick<SoftwareDto, 'id' | 'name' | 'publisher' | 'softwareType' | 'licenseModel'> | null
	defaultLicense?: Pick<SoftwareLicenseDto, 'id' | 'contractCode' | 'status'> | null
}

export interface SoftwareProfileRefOption {
	id: string
	name: string
}

export interface SoftwareProfileDto {
	id: string
	name: string
	description: string | null
	isBaseDefault: boolean
	isActive: boolean
	version: number
	items: SoftwareProfileItemDto[]
	cargos: SoftwareProfileRefOption[]
	categories: SoftwareProfileRefOption[]
	createdAt?: string
	updatedAt?: string
}

export interface SoftwareProfileItemPayload {
	softwareId: string
	defaultLicenseId?: string | null
	isRequired?: boolean
	notes?: string | null
}

export interface SoftwareProfilePayload {
	name: string
	description?: string | null
	isBaseDefault?: boolean
	isActive?: boolean
	cargoIds?: string[]
	categoryIds?: string[]
	items: SoftwareProfileItemPayload[]
	version?: number
}

export interface SoftwareProfileFormItem {
	softwareId: string
	defaultLicenseId: string
	isRequired: boolean
	notes: string
}

export interface SoftwareProfileFormValues {
	id?: string
	name: string
	description: string
	isBaseDefault: boolean
	isActive: boolean
	cargoIds: string[]
	categoryIds: string[]
	items: SoftwareProfileFormItem[]
	version: number
}

export interface SoftwareProfileQueryParams {
	pageNumber?: number
	pageSize?: number
	search?: string
	isBaseDefault?: boolean
	isActive?: boolean
	cargoId?: string
	categoryId?: string
}

export interface MergedProfileRequirement {
	softwareId: string
	softwareName?: string
	publisher?: string
	defaultLicenseId?: string | null
	contractCode?: string | null
	isRequired?: boolean
	notes?: string | null
	sourceProfileIds?: string[]
	sourceProfileNames?: string[]
	software?: Pick<SoftwareDto, 'id' | 'name' | 'publisher'> | null
	defaultLicense?: Pick<SoftwareLicenseDto, 'id' | 'contractCode'> | null
}

export interface DeviceSoftwareComplianceDto {
	deviceId: string
	cargoId: string | null
	categoryId: string | null
	isCompliant: boolean
	applicableProfiles: Array<{
		id: string
		name: string
		isBaseDefault: boolean
	}>
	missingRequired: MergedProfileRequirement[]
	missingOptional: MergedProfileRequirement[]
	extraAssigned: Array<{
		assignmentId: string
		softwareId: string
		softwareName?: string
	}>
}

export interface ApplySoftwareProfilePayload {
	profileIds?: string[]
	onlyRequired?: boolean
}

export interface ApplySoftwareProfileResponse {
	deviceId: string
	profileIds: string[]
	appliedSoftwareIds: string[]
	skippedAlreadyAssignedCount: number
}

export function validateSoftwareProfileForm(values: SoftwareProfileFormValues): string | null {
	if (!SoftwareProfileName.isValid(values.name)) {
		return SoftwareProfileName.invalidMessage(values.name)
	}
	return SoftwareProfileItems.validate(values.items)
}

export function buildSoftwareProfilePayload(
	values: SoftwareProfileFormValues,
	includeVersion = false
): SoftwareProfilePayload {
	return SoftwareProfile.create({
		name: values.name,
		description: values.description,
		isBaseDefault: values.isBaseDefault,
		isActive: values.isActive,
		cargoIds: values.cargoIds,
		categoryIds: values.categoryIds,
		items: values.items,
		version: values.version
	}).toPrimitives(includeVersion)
}

export function mapSoftwareProfileDtoToForm(profile: SoftwareProfileDto): SoftwareProfileFormValues {
	return {
		id: profile.id,
		name: profile.name,
		description: profile.description ?? '',
		isBaseDefault: Boolean(profile.isBaseDefault),
		isActive: Boolean(profile.isActive),
		cargoIds: profile.cargos?.map(c => c.id) ?? [],
		categoryIds: profile.categories?.map(c => c.id) ?? [],
		items: (profile.items ?? []).map(item => ({
			softwareId: item.softwareId,
			defaultLicenseId: item.defaultLicenseId ?? '',
			isRequired: Boolean(item.isRequired),
			notes: item.notes ?? ''
		})),
		version: profile.version ?? 0
	}
}
