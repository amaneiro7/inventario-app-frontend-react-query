import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { fetching } from '@/shared/api/api'
import { type ISPLinkDto, type ISPLinkPrimitives } from '../../domain/dto/ISPLink.dto'
import { ispLinkUrl } from '../../domain/entity/baseUrl'
import { type ISPLinkRepository } from '../../domain/repository/ISPLinkRepository'
import { type ISPLinkId } from '../../domain/value-object/ISPLinkId'

export class ISPLinkHttpRepository implements ISPLinkRepository {
	async getById({ id }: { id: Primitives<ISPLinkId> }): Promise<ISPLinkDto> {
		return await fetching<ISPLinkDto>({
			url: `${ispLinkUrl}/${encodeURIComponent(id)}`,
			method: 'GET'
		})
	}

	async getAll(queryParams?: string): Promise<Response<ISPLinkDto>> {
		const url = queryParams ? `${ispLinkUrl}?${queryParams}` : ispLinkUrl
		return await fetching<Response<ISPLinkDto>>({ url, method: 'GET' })
	}

	async save({ payload }: { payload: ISPLinkPrimitives }): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'POST',
			url: ispLinkUrl,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: Primitives<ISPLinkId>
		payload: ISPLinkPrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${ispLinkUrl}/${encodeURIComponent(id)}`,
			data: payload
		})
	}
}
