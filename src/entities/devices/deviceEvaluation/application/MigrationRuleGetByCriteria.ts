import { MigrationRuleGetAll } from './MigrationRuleGetAll'
import {
	type MigrationRuleFilters,
	createMigrationRuleParams
} from './createMigrationRuleQueryParams'
import { type MigrationRuleRepository } from '../domain/repository/MigrationRuleRepository'

export class MigrationRuleGetByCriteria {
	static readonly pageSizeOptions = [10, 25, 50, 100]
	static readonly defaultPageSize = 25
	static readonly defaultOrderBy = 'id'
	private readonly getAll: MigrationRuleGetAll

	constructor(private readonly repository: MigrationRuleRepository) {
		this.getAll = new MigrationRuleGetAll(this.repository)
	}

	async search({
		pageNumber,
		pageSize,
		orderBy = MigrationRuleGetByCriteria.defaultOrderBy,
		orderType,
		...options
	}: MigrationRuleFilters) {
		const queryParams = await createMigrationRuleParams({
			...options,
			pageNumber,
			pageSize,
			orderBy,
			orderType
		})

		return await this.getAll.execute(queryParams)
	}
}
