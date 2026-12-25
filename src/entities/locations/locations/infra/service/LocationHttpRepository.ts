import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { fetching } from '@/shared/api/api'
import { type LocationDto, type LocationPrimitives } from '../../domain/dto/Location.dto'
import { locationUrl } from '../../domain/entity/baseUrl'
import { type LocationRepository } from '../../domain/repository/LocationRepository'
import { type LocationId } from '../../domain/value-object/LocationId'

export class LocationHttpRepository implements LocationRepository {
	async getById({ id }: { id: Primitives<LocationId> }): Promise<LocationDto> {
		return await fetching<LocationDto>({
			url: `${locationUrl}/${encodeURIComponent(id)}`,
			method: 'GET'
		})
	}

	async getAll(queryParams?: string): Promise<Response<LocationDto>> {
		const url = queryParams ? `${locationUrl}?${queryParams}` : locationUrl
		return await fetching<Response<LocationDto>>({ url, method: 'GET' })
	}

	async save({ payload }: { payload: LocationPrimitives }): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'POST',
			url: locationUrl,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: Primitives<LocationId>
		payload: LocationPrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${locationUrl}/${encodeURIComponent(id)}`,
			data: payload
		})
	}
}
