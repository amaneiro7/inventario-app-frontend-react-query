import { fetching } from '@/shared/api/api'
import { type OperatingSystemSaveRepository } from '../../domain/repository/OperatingSystemSaveRepository'
import { type OperatingSystemPrimitives } from '../../domain/dto/OperatingSystem.dto'
import { operatingSystemUrl } from '../../domain/entity/baseUrl'

export class OperatingSystemSaveService implements OperatingSystemSaveRepository {
	async save({ payload }: { payload: OperatingSystemPrimitives }): Promise<{ message: string }> {
		return await fetching({
			method: 'POST',
			url: operatingSystemUrl,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: string
		payload: OperatingSystemPrimitives
	}): Promise<{ message: string }> {
		return await fetching({
			method: 'PATCH',
			url: `${operatingSystemUrl}/${id}`,
			data: payload
		})
	}
}
