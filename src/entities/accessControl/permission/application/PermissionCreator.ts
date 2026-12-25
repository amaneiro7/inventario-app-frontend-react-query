import { type PermissionParams } from '../domain/dto/Permission.dto'
import { Permission } from '../domain/entity/Permission'
import { type PermissionRepository } from '../domain/repository/PermissionRepository'
import { PermissionId } from '../domain/value-object/PermissionId'

export class PermissionCreator {
	constructor(private readonly repository: PermissionRepository) {}

	async create(params: PermissionParams): Promise<{ message: string }> {
		const payload = Permission.create(params).toPrimitives()
		return params.id
			? await this.repository.update({ id: new PermissionId(params.id).value, payload })
			: await this.repository.save({ payload })
	}
}
