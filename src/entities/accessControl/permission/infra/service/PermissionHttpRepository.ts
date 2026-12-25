import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { fetching } from '@/shared/api/api'
import { type PermissionDto, type PermissionPrimitives } from '../../domain/dto/Permission.dto'
import { permissionUrl } from '../../domain/entity/baseUrl'
import { type PermissionRepository } from '../../domain/repository/PermissionRepository'
import { type PermissionId } from '../../domain/value-object/PermissionId'

export class PermissionHttpRepository implements PermissionRepository {
	async getById({ id }: { id: Primitives<PermissionId> }): Promise<PermissionDto> {
		return await fetching<PermissionDto>({
			url: `${permissionUrl}/${encodeURIComponent(id)}`,
			method: 'GET'
		})
	}

	async getAll(queryParams?: string): Promise<Response<PermissionDto>> {
		const url = queryParams ? `${permissionUrl}?${queryParams}` : permissionUrl
		return await fetching<Response<PermissionDto>>({ url, method: 'GET' })
	}

	async save({ payload }: { payload: PermissionPrimitives }): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'POST',
			url: permissionUrl,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: Primitives<PermissionId>
		payload: PermissionPrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${permissionUrl}/${encodeURIComponent(id)}`,
			data: payload
		})
	}

	async deleteById({ id }: { id: Primitives<PermissionId> }): Promise<void> {
		return await fetching<void>({
			url: `${permissionUrl}/${encodeURIComponent(id)}`,
			method: 'DELETE'
		})
	}
}
