import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { fetching } from '@/shared/api/api'
import { type RegionDto, type RegionPrimitives } from '../../domain/dto/region.dto'
import { regionUrl } from '../../domain/entity/baseUrl'
import { type RegionRepository } from '../../domain/repository/RegionRepository'
import { type RegionId } from '../../domain/value-object/RegionId'

export class RegionHttpRepository implements RegionRepository {
	async getById({ id }: { id: Primitives<RegionId> }): Promise<RegionDto> {
		return await fetching<RegionDto>({
			url: `${regionUrl}/${encodeURIComponent(id)}`,
			method: 'GET'
		})
	}

	async getAll(queryParams?: string): Promise<Response<RegionDto>> {
		const url = queryParams ? `${regionUrl}?${queryParams}` : regionUrl
		return await fetching<Response<RegionDto>>({ url, method: 'GET' })
	}

	async save({ payload }: { payload: RegionPrimitives }): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'POST',
			url: regionUrl,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: Primitives<RegionId>
		payload: RegionPrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${regionUrl}/${encodeURIComponent(id)}`,
			data: payload
		})
	}
}
