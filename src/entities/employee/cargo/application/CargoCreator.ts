import { type CargoParams } from '../domain/dto/Cargo.dto'
import { Cargo } from '../domain/entity/Cargo'
import { type CargoRepository } from '../domain/repository/CargoRepository'
import { CargoId } from '../domain/value-object/CargoId'

export class CargoCreator {
	constructor(private readonly repository: CargoRepository) {}

	async create(params: CargoParams): Promise<{ message: string }> {
		const payload = Cargo.create(params).toPrimitives()
		return params.id
			? await this.repository.update({ id: new CargoId(params.id).value, payload })
			: await this.repository.save({ payload })
	}
}
