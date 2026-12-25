import { type LocationParams } from '../domain/dto/Location.dto'
import { Location } from '../domain/entity/Location'
import { type LocationRepository } from '../domain/repository/LocationRepository'
import { LocationId } from '../domain/value-object/LocationId'

export class LocationCreator {
	constructor(private readonly repository: LocationRepository) {}

	async create(params: LocationParams): Promise<{ message: string }> {
		const basePayload = Location.create(params).toPrimitives()
		const payload =
			params.id && typeof params.version === 'number'
				? { ...basePayload, version: params.version }
				: basePayload
		return params.id
			? await this.repository.update({ id: new LocationId(params.id).value, payload })
			: await this.repository.save({ payload })
	}
}
