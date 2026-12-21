import { fetching } from '@/shared/api/api'
import { operatingSystemUrl } from '../../domain/entity/baseUrl'
import { type OperatingSystemGetRepository } from '../../domain/repository/OperatingSystemGetRepository'
import { type OperatingSystemDto } from '../../domain/dto/OperatingSystem.dto'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type OperatingSystemId } from '../../domain/value-object/OperatingSystemId'

export class OperatingSystemGetService implements OperatingSystemGetRepository {
	async getById({ id }: { id: Primitives<OperatingSystemId> }): Promise<OperatingSystemDto> {
		return await fetching<OperatingSystemDto>({
			url: `${operatingSystemUrl}/${id}`,
			method: 'GET'
		})
	}
}
