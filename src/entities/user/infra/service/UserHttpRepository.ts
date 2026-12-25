import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { fetching } from '@/shared/api/api'
import { type LoginUserDto, type UserPrimitives } from '../../domain/dto/LoginUser.dto'
import { userURL } from '../../domain/entity/baseUrl'
import { UserRepository, type UserSaveResponse } from '../../domain/repository/UserRepository'
import { type UserId } from '../../domain/value-objects/UserId'

export class UserHttpRepository extends UserRepository {
	async getById({ id }: { id: Primitives<UserId> }): Promise<LoginUserDto> {
		return await fetching<LoginUserDto>({
			url: `${userURL}/${encodeURIComponent(id)}`,
			method: 'GET'
		})
	}

	async getAll(queryParams?: string): Promise<Response<LoginUserDto>> {
		const url = queryParams ? `${userURL}?${queryParams}` : userURL
		return await fetching<Response<LoginUserDto>>({
			url,
			method: 'GET'
		})
	}

	async save({ payload }: { payload: UserPrimitives }): Promise<UserSaveResponse> {
		return await fetching<UserSaveResponse>({
			method: 'POST',
			url: `${userURL}/register`,
			data: payload
		})
	}

	async update({
		id,
		payload
	}: {
		id: Primitives<UserId>
		payload: UserPrimitives
	}): Promise<UserSaveResponse> {
		return await fetching<UserSaveResponse>({
			method: 'PATCH',
			url: `${userURL}/update`,
			data: { id, payload }
		})
	}
}
