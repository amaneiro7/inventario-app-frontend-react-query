import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type LocationDto, type LocationPrimitives } from '../dto/Location.dto'
import { type LocationId } from '../value-object/LocationId'

export abstract class LocationRepository {
	abstract getById({ id }: { id: Primitives<LocationId> }): Promise<LocationDto>
	abstract getAll(queryParams?: string): Promise<Response<LocationDto>>
	abstract save({ payload }: { payload: LocationPrimitives }): Promise<{ message: string }>
	abstract update({
		id,
		payload
	}: {
		id: Primitives<LocationId>
		payload: LocationPrimitives
	}): Promise<{ message: string }>
}
