import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type CargoDto, type CargoPrimitives } from '../dto/Cargo.dto'
import { type CargoId } from '../value-object/CargoId'

export abstract class CargoRepository {
	abstract getById({ id }: { id: Primitives<CargoId> }): Promise<CargoDto>
	abstract getAll(queryParams?: string): Promise<Response<CargoDto>>
	abstract save({ payload }: { payload: CargoPrimitives }): Promise<{ message: string }>
	abstract update({
		id,
		payload
	}: {
		id: Primitives<CargoId>
		payload: CargoPrimitives
	}): Promise<{ message: string }>
}
