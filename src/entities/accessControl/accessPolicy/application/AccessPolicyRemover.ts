import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type AccessPolicyRepository } from '../domain/repository/AccessPolicyRepository'
import { AccessPolicyId } from '../domain/value-object/AccessPolicyId'

export class AccessPolicyRemover {
	constructor(private readonly repository: AccessPolicyRepository) {}

	async execute({ id }: { id: Primitives<AccessPolicyId> }): Promise<void> {
		return await this.repository.deleteById({ id: new AccessPolicyId(id).value })
	}
}
