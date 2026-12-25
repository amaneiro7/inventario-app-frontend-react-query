import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type AccessPolicyDto, type AccessPolicyPrimitives } from '../dto/AccessPolicy.dto'
import { type AccessPolicyId } from '../value-object/AccessPolicyId'

export abstract class AccessPolicyRepository {
	abstract getById({ id }: { id: Primitives<AccessPolicyId> }): Promise<AccessPolicyDto>
	abstract getAll(queryParams?: string): Promise<Response<AccessPolicyDto>>
	abstract save({ payload }: { payload: AccessPolicyPrimitives }): Promise<{ message: string }>
	abstract update({
		id,
		payload
	}: {
		id: Primitives<AccessPolicyId>
		payload: AccessPolicyPrimitives
	}): Promise<{ message: string }>
	abstract deleteById({ id }: { id: Primitives<AccessPolicyId> }): Promise<void>
}
