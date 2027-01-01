import { fetching } from '@/shared/api/api'
import { type UserAuthDTO } from '../../domain/dto/LoginAuth.dto'
import { type RefreshTokenRepository } from '../../domain/repository/refreshTokenRepository'

export class RefreshTokenService implements RefreshTokenRepository {
	async run() {
		return await fetching<UserAuthDTO>({
			method: 'POST',
			url: 'auth/refresh-token',
			withCredentials: true
		})
	}
}
