import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type Source } from '@/types/type'
import { type ModelDto, type ModelPrimitives } from '../dto/Model.dto'
import { type ModelId } from '../value-object/ModelId'

export abstract class ModelRepository {
	abstract getById({ id }: { id: Primitives<ModelId> }): Promise<ModelDto>
	abstract getAll(queryParams?: string): Promise<Response<ModelDto>>
	abstract save({ payload }: { payload: ModelPrimitives }): Promise<{ message: string }>
	abstract update({
		id,
		payload
	}: {
		id: Primitives<ModelId>
		payload: ModelPrimitives
	}): Promise<{ message: string }>
	abstract download({ source, queryParams }: { source: Source; queryParams?: string }): Promise<void>
}
