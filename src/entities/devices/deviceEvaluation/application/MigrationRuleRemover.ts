import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type MigrationRuleRepository } from '../domain/repository/MigrationRuleRepository'
import { MigrationRuleId } from '../domain/value-object/MigrationRuleId'

export class MigrationRuleRemover {
	constructor(private readonly repository: MigrationRuleRepository) {}

	async execute({ id }: { id: Primitives<MigrationRuleId> }): Promise<void> {
		await this.repository.deleteById({ id: new MigrationRuleId(id).value })
	}
}
