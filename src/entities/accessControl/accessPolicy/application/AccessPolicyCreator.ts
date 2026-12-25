import { type AccessPolicyParams } from '../domain/dto/AccessPolicy.dto'
import { AccessPolicy } from '../domain/entity/AccessPolicy'
import { type AccessPolicyRepository } from '../domain/repository/AccessPolicyRepository'
import { AccessPolicyId } from '../domain/value-object/AccessPolicyId'

export class AccessPolicyCreator {
	constructor(private readonly repository: AccessPolicyRepository) {}

	async create(params: AccessPolicyParams): Promise<{ message: string }> {
		const basePayload = AccessPolicy.create(params).toPrimitives()
		const payload =
			params.id && typeof params.version === 'number'
				? { ...basePayload, version: params.version }
				: basePayload
		return params.id
			? await this.repository.update({ id: new AccessPolicyId(params.id).value, payload })
			: await this.repository.save({ payload })
	}
}
