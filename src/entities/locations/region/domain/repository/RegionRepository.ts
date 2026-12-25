import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type RegionDto, type RegionPrimitives } from '../dto/region.dto'
import { type RegionId } from '../value-object/RegionId'

export abstract class RegionRepository {
	abstract getById({ id }: { id: Primitives<RegionId> }): Promise<RegionDto>
	abstract getAll(queryParams?: string): Promise<Response<RegionDto>>
	abstract save({ payload }: { payload: RegionPrimitives }): Promise<{ message: string }>
	abstract update({
		id,
		payload
	}: {
		id: Primitives<RegionId>
		payload: RegionPrimitives
	}): Promise<{ message: string }>
}
