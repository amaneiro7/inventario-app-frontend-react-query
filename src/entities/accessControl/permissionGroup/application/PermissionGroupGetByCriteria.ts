import { PermissionGroupGetAll } from './PermissionGroupGetAll'
import {
	type PermissionGroupFilters,
	createPermissionGroupParams
} from './createPermissionGroupQueryParams'
import { type PermissionGroupRepository } from '../domain/repository/PermissionGroupRepository'

export class PermissionGroupGetByCriteria {
	static readonly pageSizeOptions = [10, 25, 50, 100]
	static readonly defaultPageSize = 25
	static readonly defaultOrderBy = 'name'
	private readonly getAll: PermissionGroupGetAll

	constructor(private readonly repository: PermissionGroupRepository) {
		this.getAll = new PermissionGroupGetAll(this.repository)
	}

	async search({
		pageNumber,
		pageSize,
		orderBy = PermissionGroupGetByCriteria.defaultOrderBy,
		orderType,
		...options
	}: PermissionGroupFilters) {
		const queryParams = await createPermissionGroupParams({
			...options,
			pageNumber,
			pageSize,
			orderBy,
			orderType
		})

		return await this.getAll.execute(queryParams)
	}
}
