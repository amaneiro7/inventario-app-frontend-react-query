import { type RegionParams } from '../domain/dto/region.dto'
import { Region } from '../domain/entity/Region'
import { type RegionRepository } from '../domain/repository/RegionRepository'
import { RegionId } from '../domain/value-object/RegionId'

export class RegionCreator {
	constructor(private readonly repository: RegionRepository) {}

	async create(params: RegionParams): Promise<{ message: string }> {
		const payload = Region.create(params).toPrimitives()
		if (!params.id) {
			throw new Error('id is required')
		}
		return await this.repository.update({
			id: new RegionId(params.id).value,
			payload
		})
	}
}
