import { type UnidadParams } from '../domain/dto/Unidad.dto'
import { Unidad } from '../domain/entity/Unidad'
import { type UnidadRepository } from '../domain/repository/UnidadRepository'
import { UnidadId } from '../domain/value-object/UnidadId'

export class UnidadCreator {
	constructor(private readonly repository: UnidadRepository) {}

	async create(params: UnidadParams): Promise<{ message: string }> {
		const payload = Unidad.create(params).toPrimitives()
		return params.id
			? await this.repository.update({ id: new UnidadId(params.id).value, payload })
			: await this.repository.save({ payload })
	}
}
