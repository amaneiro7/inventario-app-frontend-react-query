import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type SiteDto, type SitePrimitives } from '../dto/Site.dto'
import { type SiteId } from '../value-object/SiteId'

export abstract class SiteRepository {
	abstract getById({ id }: { id: Primitives<SiteId> }): Promise<SiteDto>
	abstract getAll(queryParams?: string): Promise<Response<SiteDto>>
	abstract save({ payload }: { payload: SitePrimitives }): Promise<{ message: string }>
	abstract update({
		id,
		payload
	}: {
		id: Primitives<SiteId>
		payload: SitePrimitives
	}): Promise<{ message: string }>
}
