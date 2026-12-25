import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { fetching } from '@/shared/api/api'
import {
	type MigrationRuleDto,
	type MigrationRulePrimitives
} from '../../domain/dto/MigrationRule.dto'
import { migrationRuleUrl } from '../../domain/entity/baseUrl'
import { MigrationRuleRepository } from '../../domain/repository/MigrationRuleRepository'
import { type MigrationRuleId } from '../../domain/value-object/MigrationRuleId'

export class MigrationRuleHttpRepository extends MigrationRuleRepository {
	async getById({ id }: { id: Primitives<MigrationRuleId> }): Promise<MigrationRuleDto> {
		return await fetching<MigrationRuleDto>({
			url: `${migrationRuleUrl}/${encodeURIComponent(id)}`,
			method: 'GET'
		})
	}

	async getAll(queryParams?: string): Promise<Response<MigrationRuleDto>> {
		const url = queryParams ? `${migrationRuleUrl}?${queryParams}` : migrationRuleUrl
		return await fetching<Response<MigrationRuleDto>>({ url, method: 'GET' })
	}

	async save({
		payload
	}: {
		payload: MigrationRulePrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'POST',
			url: migrationRuleUrl,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: Primitives<MigrationRuleId>
		payload: MigrationRulePrimitives
	}): Promise<{ message: string }> {
		return await fetching<{ message: string }>({
			method: 'PATCH',
			url: `${migrationRuleUrl}/${encodeURIComponent(id)}`,
			data: payload
		})
	}

	async deleteById({ id }: { id: Primitives<MigrationRuleId> }): Promise<void> {
		return await fetching<void>({
			url: `${migrationRuleUrl}/${encodeURIComponent(id)}`,
			method: 'DELETE'
		})
	}
}
