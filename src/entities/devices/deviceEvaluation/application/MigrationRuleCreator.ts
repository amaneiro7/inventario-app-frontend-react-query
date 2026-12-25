import { type MigrationRuleParams } from '../domain/dto/MigrationRule.dto'
import { MigrationRule } from '../domain/entity/MigrationRule'
import { type MigrationRuleRepository } from '../domain/repository/MigrationRuleRepository'
import { MigrationRuleId } from '../domain/value-object/MigrationRuleId'

export class MigrationRuleCreator {
	constructor(private readonly repository: MigrationRuleRepository) {}

	async create(params: MigrationRuleParams): Promise<{ message: string }> {
		const payload = MigrationRule.create(params).toPrimitives()
		return params.id
			? await this.repository.update({
					id: new MigrationRuleId(params.id).value,
					payload
				})
			: await this.repository.save({ payload })
	}
}
