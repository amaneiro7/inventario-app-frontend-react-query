import { type OperatingSystemDto } from '../domain/dto/OperatingSystem.dto'
import { type DefaultOperatingSystem } from '../infra/reducers/operatingSystemFormReducer'

export const adaptOperatingSystemData = (
	data: OperatingSystemDto
): DefaultOperatingSystem => ({
	id: data.id,
	name: data.name ?? '',
	buildNumber: data.buildNumber ?? '',
	version: data.version ?? '',
	operatingSystemFamilyId: data.operatingSystemFamilyId || data.family?.id || '',
	updatedAt: data.updatedAt
})
