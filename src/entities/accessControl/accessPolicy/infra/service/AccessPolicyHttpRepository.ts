import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { fetching } from '@/shared/api/api'
import { type AccessPolicyDto, type AccessPolicyPrimitives } from '../../domain/dto/AccessPolicy.dto'
import { accessPolicyUrl } from '../../domain/entity/baseUrl'
import { type AccessPolicyRepository } from '../../domain/repository/AccessPolicyRepository'
import { type AccessPolicyId } from '../../domain/value-object/AccessPolicyId'

export class AccessPolicyHttpRepository implements AccessPolicyRepository {
	async getById({ id }: { id: Primitives<AccessPolicyId> }): Promise<AccessPolicyDto> {
		return await fetching<AccessPolicyDto>({
			url: `${accessPolicyUrl}/${encodeURIComponent(id)}`,
			method: 'GET'
		})
	}

	async getAll(queryParams?: string): Promise<Response<AccessPolicyDto>> {
		const url = queryParams ? `${accessPolicyUrl}?${queryParams}` : accessPolicyUrl
		return await fetching<Response<AccessPolicyDto>>({ url, method: 'GET' })
	}

	async save({ payload }: { payload: AccessPolicyPrimitives }): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'POST',
			url: accessPolicyUrl,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: Primitives<AccessPolicyId>
		payload: AccessPolicyPrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${accessPolicyUrl}/${encodeURIComponent(id)}`,
			data: payload
		})
	}

	async deleteById({ id }: { id: Primitives<AccessPolicyId> }): Promise<void> {
		return await fetching<void>({
			url: `${accessPolicyUrl}/${encodeURIComponent(id)}`,
			method: 'DELETE'
		})
	}
}
