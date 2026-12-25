import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { fetching } from '@/shared/api/api'
import { type SiteDto, type SitePrimitives } from '../../domain/dto/Site.dto'
import { siteUrl } from '../../domain/entity/baseUrl'
import { type SiteRepository } from '../../domain/repository/SiteRepository'
import { type SiteId } from '../../domain/value-object/SiteId'

export class SiteHttpRepository implements SiteRepository {
	async getById({ id }: { id: Primitives<SiteId> }): Promise<SiteDto> {
		return await fetching<SiteDto>({
			url: `${siteUrl}/${encodeURIComponent(id)}`,
			method: 'GET'
		})
	}

	async getAll(queryParams?: string): Promise<Response<SiteDto>> {
		const url = queryParams ? `${siteUrl}?${queryParams}` : siteUrl
		return await fetching<Response<SiteDto>>({ url, method: 'GET' })
	}

	async save({ payload }: { payload: SitePrimitives }): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'POST',
			url: siteUrl,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: Primitives<SiteId>
		payload: SitePrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${siteUrl}/${encodeURIComponent(id)}`,
			data: payload
		})
	}
}
