import { type Response } from '@/entities/shared/domain/methods/Response'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type LoginUserDto, type UserPrimitives } from '../dto/LoginUser.dto'
import { type UserId } from '../value-objects/UserId'

export interface UserSaveResponse {
	message: string
	data?: LoginUserDto
}

export abstract class UserRepository {
	abstract getById({ id }: { id: Primitives<UserId> }): Promise<LoginUserDto>
	abstract getAll(queryParams?: string): Promise<Response<LoginUserDto>>
	abstract save({ payload }: { payload: UserPrimitives }): Promise<UserSaveResponse>
	abstract update({
		id,
		payload
	}: {
		id: Primitives<UserId>
		payload: UserPrimitives
	}): Promise<UserSaveResponse>
}
