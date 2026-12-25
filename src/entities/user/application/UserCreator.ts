import { type UserParams } from '../domain/dto/LoginUser.dto'
import { User } from '../domain/entity/User'
import { type UserRepository, type UserSaveResponse } from '../domain/repository/UserRepository'
import { UserId } from '../domain/value-objects/UserId'

export class UserCreator {
	constructor(private readonly repository: UserRepository) {}

	async create(params: UserParams): Promise<UserSaveResponse> {
		const payload = User.create(params).toPrimitives()
		return params.id
			? await this.repository.update({ id: new UserId(params.id).value, payload })
			: await this.repository.save({ payload })
	}
}
