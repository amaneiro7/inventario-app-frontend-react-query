import { fetching } from '@/shared/api/api'
import { type UserAuthDTO, type LoginParams } from '../../domain/dto/LoginAuth.dto'
import { type LoginUserRepository } from '../../domain/repository/loginUserRepository'

export class LoginService implements LoginUserRepository {
	async run({ userNameOrEmail, password, method = 'local' }: LoginParams): Promise<UserAuthDTO> {
		const url = method === 'ldap' ? 'auth/login/ldap' : 'auth/login/local'
		return await fetching<UserAuthDTO>({
			method: 'POST',
			url,
			data: { userNameOrEmail, password }
		})
	}
}
