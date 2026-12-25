import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import {
	type MigrationRuleDto,
	type MigrationRulePrimitives
} from '../dto/MigrationRule.dto'
import { type MigrationRuleId } from '../value-object/MigrationRuleId'

export abstract class MigrationRuleRepository {
	abstract getById({ id }: { id: Primitives<MigrationRuleId> }): Promise<MigrationRuleDto>
	abstract getAll(queryParams?: string): Promise<Response<MigrationRuleDto>>
	abstract save({
		payload
	}: {
		payload: MigrationRulePrimitives
	}): Promise<{ message: string }>
	abstract update({
		id,
		payload
	}: {
		id: Primitives<MigrationRuleId>
		payload: MigrationRulePrimitives
	}): Promise<{ message: string }>
	abstract deleteById({ id }: { id: Primitives<MigrationRuleId> }): Promise<void>
}
