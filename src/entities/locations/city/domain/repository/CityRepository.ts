import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type CityDto, type CityPrimitives } from '../dto/City.dto'
import { type CityId } from '../value-object/CityId'

export abstract class CityRepository {
	abstract getById({ id }: { id: Primitives<CityId> }): Promise<CityDto>
	abstract getAll(queryParams?: string): Promise<Response<CityDto>>
	abstract save({ payload }: { payload: CityPrimitives }): Promise<{ message: string }>
	abstract update({
		id,
		payload
	}: {
		id: Primitives<CityId>
		payload: CityPrimitives
	}): Promise<{ message: string }>
}
