import { Brand } from '../domain/entity/Brand'
import { BrandId } from '../domain/value-object/BrandId'
import { type BrandRepository } from '../domain/repository/BrandRepository'
import { type BrandParams } from '../domain/dto/Brand.dto'

/**
 * `BrandCreator`
 * @class
 * @description Caso de uso puro para crear o actualizar entidades `Brand`.
 * Valida las reglas de dominio mediante `Brand.create` y delega la persistencia
 * al repositorio inyectado preservando los errores tipados (`ConflictError`,
 * `ForbiddenError`, `BadRequestError`, etc.).
 */
export class BrandCreator {
	constructor(private readonly repository: BrandRepository) {}

	async create(params: BrandParams): Promise<{ message: string }> {
		const payload = Brand.create(params).toPrimitives()
		return params.id
			? await this.repository.update({ id: new BrandId(params.id).value, payload })
			: await this.repository.save({ payload })
	}
}
