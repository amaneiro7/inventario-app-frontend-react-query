import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type BrandDto, type BrandPrimitives } from '../dto/Brand.dto'
import { type BrandId } from '../value-object/BrandId'

/**
 * `BrandRepository`
 * @abstract
 * @class
 * @description Contrato consolidado de repositorio para la entidad `Brand`.
 * Mantiene inversión de dependencias estricta (DDD) agrupando las operaciones
 * de lectura y escritura en una única interfaz de dominio.
 */
export abstract class BrandRepository {
	abstract getById({ id }: { id: Primitives<BrandId> }): Promise<BrandDto>
	abstract getAll(queryParams?: string): Promise<Response<BrandDto>>
	abstract save({ payload }: { payload: BrandPrimitives }): Promise<{ message: string }>
	abstract update({
		id,
		payload
	}: {
		id: Primitives<BrandId>
		payload: BrandPrimitives
	}): Promise<{ message: string }>
}
