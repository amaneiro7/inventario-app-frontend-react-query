import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { fetching } from '@/shared/api/api'
import { type UnidadDto, type UnidadPrimitives } from '../../domain/dto/Unidad.dto'
import { unidadUrl } from '../../domain/entity/baseUrl'
import { type UnidadRepository } from '../../domain/repository/UnidadRepository'
import { type UnidadId } from '../../domain/value-object/UnidadId'

export class UnidadHttpRepository implements UnidadRepository {
	async getById({ id }: { id: Primitives<UnidadId> }): Promise<UnidadDto> {
		return await fetching<UnidadDto>({
			url: `${unidadUrl}/${encodeURIComponent(id)}`,
			method: 'GET'
		})
	}

	async getAll(queryParams?: string): Promise<Response<UnidadDto>> {
		const url = queryParams ? `${unidadUrl}?${queryParams}` : unidadUrl
		return await fetching<Response<UnidadDto>>({ url, method: 'GET' })
	}

	async save({ payload }: { payload: UnidadPrimitives }): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'POST',
			url: unidadUrl,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: Primitives<UnidadId>
		payload: UnidadPrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${unidadUrl}/${encodeURIComponent(id)}`,
			data: payload
		})
	}
}
