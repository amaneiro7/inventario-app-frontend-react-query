import { fetching } from '@/shared/api/api'
import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type BrandDto, type BrandPrimitives } from '../../domain/dto/Brand.dto'
import { brandUrl } from '../../domain/entity/baseUrl'
import { type BrandRepository } from '../../domain/repository/BrandRepository'
import { type BrandId } from '../../domain/value-object/BrandId'

/**
 * `BrandHttpRepository`
 * @class
 * @implements {BrandRepository}
 * @description Implementación HTTP consolidada del repositorio `BrandRepository`.
 */
export class BrandHttpRepository implements BrandRepository {
	async getById({ id }: { id: Primitives<BrandId> }): Promise<BrandDto> {
		return await fetching<BrandDto>({
			url: `${brandUrl}/${encodeURIComponent(id)}`,
			method: 'GET'
		})
	}

	async getAll(queryParams?: string): Promise<Response<BrandDto>> {
		const url = queryParams ? `${brandUrl}?${queryParams}` : brandUrl
		return await fetching<Response<BrandDto>>({ url, method: 'GET' })
	}

	async save({ payload }: { payload: BrandPrimitives }): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'POST',
			url: brandUrl,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: Primitives<BrandId>
		payload: BrandPrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${brandUrl}/${encodeURIComponent(id)}`,
			data: payload
		})
	}
}
