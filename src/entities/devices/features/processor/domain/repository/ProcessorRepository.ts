import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type ProcessorDto, type ProcessorPrimitives } from '../dto/Processor.dto'
import { type ProcessorId } from '../value-object/ProcessorId'

export abstract class ProcessorRepository {
	abstract getById({ id }: { id: Primitives<ProcessorId> }): Promise<ProcessorDto>
	abstract getAll(queryParams?: string): Promise<Response<ProcessorDto>>
	abstract save({ payload }: { payload: ProcessorPrimitives }): Promise<{ message: string }>
	abstract update({
		id,
		payload
	}: {
		id: Primitives<ProcessorId>
		payload: ProcessorPrimitives
	}): Promise<{ message: string }>
}
