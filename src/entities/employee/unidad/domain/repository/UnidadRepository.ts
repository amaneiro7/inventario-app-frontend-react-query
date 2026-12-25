import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type UnidadDto, type UnidadPrimitives } from '../dto/Unidad.dto'
import { type UnidadId } from '../value-object/UnidadId'

export abstract class UnidadRepository {
	abstract getById({ id }: { id: Primitives<UnidadId> }): Promise<UnidadDto>
	abstract getAll(queryParams?: string): Promise<Response<UnidadDto>>
	abstract save({ payload }: { payload: UnidadPrimitives }): Promise<{ message: string }>
	abstract update({
		id,
		payload
	}: {
		id: Primitives<UnidadId>
		payload: UnidadPrimitives
	}): Promise<{ message: string }>
}
