import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type PermissionGroupRepository } from '../domain/repository/PermissionGroupRepository'
import { PermissionGroupId } from '../domain/value-object/PermissionGroupId'

export class PermissionGroupRemover {
	constructor(private readonly repository: PermissionGroupRepository) {}

	async execute({ id }: { id: Primitives<PermissionGroupId> }): Promise<void> {
		await this.repository.deleteById({ id: new PermissionGroupId(id).value })
	}
}
