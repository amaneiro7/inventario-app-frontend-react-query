import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { fetching } from '@/shared/api/api'
import { type CityDto, type CityPrimitives } from '../../domain/dto/City.dto'
import { cityUrl } from '../../domain/entity/baseUrl'
import { type CityRepository } from '../../domain/repository/CityRepository'
import { type CityId } from '../../domain/value-object/CityId'

export class CityHttpRepository implements CityRepository {
	async getById({ id }: { id: Primitives<CityId> }): Promise<CityDto> {
		return await fetching<CityDto>({
			url: `${cityUrl}/${encodeURIComponent(id)}`,
			method: 'GET'
		})
	}

	async getAll(queryParams?: string): Promise<Response<CityDto>> {
		const url = queryParams ? `${cityUrl}?${queryParams}` : cityUrl
		return await fetching<Response<CityDto>>({ url, method: 'GET' })
	}

	async save({ payload }: { payload: CityPrimitives }): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'POST',
			url: cityUrl,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: Primitives<CityId>
		payload: CityPrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${cityUrl}/${encodeURIComponent(id)}`,
			data: payload
		})
	}
}
