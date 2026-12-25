import { type CityParams } from '../domain/dto/City.dto'
import { City } from '../domain/entity/City'
import { type CityRepository } from '../domain/repository/CityRepository'
import { CityId } from '../domain/value-object/CityId'

export class CityCreator {
	constructor(private readonly repository: CityRepository) {}

	async create(params: CityParams): Promise<{ message: string }> {
		const payload = City.create(params).toPrimitives()
		return params.id
			? await this.repository.update({ id: new CityId(params.id).value, payload })
			: await this.repository.save({ payload })
	}
}
