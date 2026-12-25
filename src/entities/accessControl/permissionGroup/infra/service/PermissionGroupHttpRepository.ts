import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { fetching } from '@/shared/api/api'
import {
	type PermissionGroupDto,
	type PermissionGroupPrimitives
} from '../../domain/dto/PermissionGroup.dto'
import { permissionGroupUrl } from '../../domain/entity/baseUrl'
import { PermissionGroupRepository } from '../../domain/repository/PermissionGroupRepository'
import { type PermissionGroupId } from '../../domain/value-object/PermissionGroupId'

export class PermissionGroupHttpRepository extends PermissionGroupRepository {
	async getById({ id }: { id: Primitives<PermissionGroupId> }): Promise<PermissionGroupDto> {
		return await fetching<PermissionGroupDto>({
			url: `${permissionGroupUrl}/${encodeURIComponent(id)}`,
			method: 'GET'
		})
	}

	async getAll(queryParams?: string): Promise<Response<PermissionGroupDto>> {
		const url = queryParams ? `${permissionGroupUrl}?${queryParams}` : permissionGroupUrl
		return await fetching<Response<PermissionGroupDto>>({ url, method: 'GET' })
	}

	async save({
		payload
	}: {
		payload: PermissionGroupPrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'POST',
			url: permissionGroupUrl,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: Primitives<PermissionGroupId>
		payload: PermissionGroupPrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${permissionGroupUrl}/${encodeURIComponent(id)}`,
			data: payload
		})
	}

	async deleteById({ id }: { id: Primitives<PermissionGroupId> }): Promise<void> {
		return await fetching<void>({
			url: `${permissionGroupUrl}/${encodeURIComponent(id)}`,
			method: 'DELETE'
		})
	}
}
