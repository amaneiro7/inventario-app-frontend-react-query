import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { fetching } from '@/shared/api/api'
import { type Source } from '@/types/type'
import { type ModelDto, type ModelPrimitives } from '../../domain/dto/Model.dto'
import { modelUrl } from '../../domain/entity/baseUrl'
import { ModelRepository } from '../../domain/repository/ModelRepository'
import { type ModelId } from '../../domain/value-object/ModelId'

export class ModelHttpRepository extends ModelRepository {
	async getById({ id }: { id: Primitives<ModelId> }): Promise<ModelDto> {
		return await fetching<ModelDto>({
			url: `${modelUrl}/${encodeURIComponent(id)}`,
			method: 'GET'
		})
	}

	async getAll(queryParams?: string): Promise<Response<ModelDto>> {
		const url = queryParams ? `${modelUrl}?${queryParams}` : modelUrl
		return await fetching<Response<ModelDto>>({
			url,
			method: 'GET'
		})
	}

	async save({ payload }: { payload: ModelPrimitives }): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'POST',
			url: modelUrl,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: Primitives<ModelId>
		payload: ModelPrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${modelUrl}/${encodeURIComponent(id)}`,
			data: payload
		})
	}

	async download({
		source,
		queryParams
	}: {
		queryParams?: string
		source: Source
	}): Promise<void> {
		const url = queryParams ? `${modelUrl}/download?${queryParams}` : `${modelUrl}/download`
		return await fetching(
			{
				method: 'GET',
				url
			},
			source
		)
	}
}
