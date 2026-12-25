import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type ISPLinkDto, type ISPLinkPrimitives } from '../dto/ISPLink.dto'
import { type ISPLinkId } from '../value-object/ISPLinkId'

export abstract class ISPLinkRepository {
	abstract getById({ id }: { id: Primitives<ISPLinkId> }): Promise<ISPLinkDto>
	abstract getAll(queryParams?: string): Promise<Response<ISPLinkDto>>
	abstract save({ payload }: { payload: ISPLinkPrimitives }): Promise<{ message: string }>
	abstract update({
		id,
		payload
	}: {
		id: Primitives<ISPLinkId>
		payload: ISPLinkPrimitives
	}): Promise<{ message: string }>
}
