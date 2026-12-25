import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type PermissionDto, type PermissionPrimitives } from '../dto/Permission.dto'
import { type PermissionId } from '../value-object/PermissionId'

export abstract class PermissionRepository {
	abstract getById({ id }: { id: Primitives<PermissionId> }): Promise<PermissionDto>
	abstract getAll(queryParams?: string): Promise<Response<PermissionDto>>
	abstract save({ payload }: { payload: PermissionPrimitives }): Promise<{ message: string }>
	abstract update({
		id,
		payload
	}: {
		id: Primitives<PermissionId>
		payload: PermissionPrimitives
	}): Promise<{ message: string }>
	abstract deleteById({ id }: { id: Primitives<PermissionId> }): Promise<void>
}
