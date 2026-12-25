import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type PermissionRepository } from '../domain/repository/PermissionRepository'
import { PermissionId } from '../domain/value-object/PermissionId'

export class PermissionRemover {
	constructor(private readonly repository: PermissionRepository) {}

	async execute({ id }: { id: Primitives<PermissionId> }): Promise<void> {
		return await this.repository.deleteById({ id: new PermissionId(id).value })
	}
}
