import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { fetching } from '@/shared/api/api'
import {
	type OperatingSystemDto,
	type OperatingSystemPrimitives
} from '../../domain/dto/OperatingSystem.dto'
import { operatingSystemUrl } from '../../domain/entity/baseUrl'
import { type OperatingSystemRepository } from '../../domain/repository/OperatingSystemRepository'
import { type OperatingSystemId } from '../../domain/value-object/OperatingSystemId'

export class OperatingSystemHttpRepository implements OperatingSystemRepository {
	async getById({ id }: { id: Primitives<OperatingSystemId> }): Promise<OperatingSystemDto> {
		return await fetching<OperatingSystemDto>({
			url: `${operatingSystemUrl}/${encodeURIComponent(id)}`,
			method: 'GET'
		})
	}

	async getAll(queryParams?: string): Promise<Response<OperatingSystemDto>> {
		const url = queryParams ? `${operatingSystemUrl}?${queryParams}` : operatingSystemUrl
		return await fetching<Response<OperatingSystemDto>>({ url, method: 'GET' })
	}

	async save({ payload }: { payload: OperatingSystemPrimitives }): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'POST',
			url: operatingSystemUrl,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: Primitives<OperatingSystemId>
		payload: OperatingSystemPrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${operatingSystemUrl}/${encodeURIComponent(id)}`,
			data: payload
		})
	}
}
