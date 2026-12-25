import { type PermissionGroupParams } from '../domain/dto/PermissionGroup.dto'
import { PermissionGroup } from '../domain/entity/PermissionGroup'
import { type PermissionGroupRepository } from '../domain/repository/PermissionGroupRepository'
import { PermissionGroupId } from '../domain/value-object/PermissionGroupId'

export class PermissionGroupCreator {
	constructor(private readonly repository: PermissionGroupRepository) {}

	async create(params: PermissionGroupParams): Promise<{ message: string }> {
		const payload = PermissionGroup.create(params).toPrimitives()
		return params.id
			? await this.repository.update({
					id: new PermissionGroupId(params.id).value,
					payload
				})
			: await this.repository.save({ payload })
	}
}
