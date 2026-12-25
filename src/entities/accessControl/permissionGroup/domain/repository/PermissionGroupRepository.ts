import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import {
	type PermissionGroupDto,
	type PermissionGroupPrimitives
} from '../dto/PermissionGroup.dto'
import { type PermissionGroupId } from '../value-object/PermissionGroupId'

export abstract class PermissionGroupRepository {
	abstract getById({ id }: { id: Primitives<PermissionGroupId> }): Promise<PermissionGroupDto>
	abstract getAll(queryParams?: string): Promise<Response<PermissionGroupDto>>
	abstract save({
		payload
	}: {
		payload: PermissionGroupPrimitives
	}): Promise<{ message: string }>
	abstract update({
		id,
		payload
	}: {
		id: Primitives<PermissionGroupId>
		payload: PermissionGroupPrimitives
	}): Promise<{ message: string }>
	abstract deleteById({ id }: { id: Primitives<PermissionGroupId> }): Promise<void>
}
