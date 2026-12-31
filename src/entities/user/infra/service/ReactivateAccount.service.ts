import { fetching } from '@/shared/api/api'
import { userURL } from '../../domain/entity/baseUrl'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type UserId } from '../../domain/value-objects/UserId'
import { type ReactivateAccountRepository } from '../../domain/repository/ReactivateAccountRepository'

export class ReactivateAccountService implements ReactivateAccountRepository {
	async run({
		id,
		resetPassword
	}: {
		id: Primitives<UserId>
		resetPassword?: boolean
	}): Promise<{ message: string }> {
		return await fetching({
			method: 'PATCH',
			url: `${userURL}/reactivate`,
			data: resetPassword === undefined ? { id } : { id, resetPassword }
		})
	}
}
