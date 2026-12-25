import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import {
	type OperatingSystemDto,
	type OperatingSystemPrimitives
} from '../dto/OperatingSystem.dto'
import { type OperatingSystemId } from '../value-object/OperatingSystemId'

export abstract class OperatingSystemRepository {
	abstract getById({ id }: { id: Primitives<OperatingSystemId> }): Promise<OperatingSystemDto>
	abstract getAll(queryParams?: string): Promise<Response<OperatingSystemDto>>
	abstract save({ payload }: { payload: OperatingSystemPrimitives }): Promise<{ message: string }>
	abstract update({
		id,
		payload
	}: {
		id: Primitives<OperatingSystemId>
		payload: OperatingSystemPrimitives
	}): Promise<{ message: string }>
}
