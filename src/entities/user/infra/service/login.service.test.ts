import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fetching } from '@/shared/api/api'
import { LoginService } from './login.service'

vi.mock('@/shared/api/api', () => ({
	fetching: vi.fn()
}))

const mockedFetching = vi.mocked(fetching)

describe('LoginService', () => {
	const service = new LoginService()

	beforeEach(() => {
		vi.clearAllMocks()
		mockedFetching.mockResolvedValue({
			user: { id: 'u-1', userName: 'jdoe' },
			accessToken: 'token-123',
			message: 'OK',
			permissions: []
		})
	})

	it('posts to auth/login/local by default without leaking method in body', async () => {
		await service.run({ userNameOrEmail: 'jdoe', password: 'Password1!' })

		expect(mockedFetching).toHaveBeenCalledWith({
			method: 'POST',
			url: 'auth/login/local',
			data: { userNameOrEmail: 'jdoe', password: 'Password1!' }
		})
	})

	it('posts to auth/login/local when method is local', async () => {
		await service.run({ userNameOrEmail: 'jdoe', password: 'Password1!', method: 'local' })

		expect(mockedFetching).toHaveBeenCalledWith({
			method: 'POST',
			url: 'auth/login/local',
			data: { userNameOrEmail: 'jdoe', password: 'Password1!' }
		})
	})

	it('posts to auth/login/ldap when method is ldap without leaking method in body', async () => {
		await service.run({
			userNameOrEmail: 'jdoe@bnc.com.ve',
			password: 'Dev12345.',
			method: 'ldap'
		})

		expect(mockedFetching).toHaveBeenCalledWith({
			method: 'POST',
			url: 'auth/login/ldap',
			data: { userNameOrEmail: 'jdoe@bnc.com.ve', password: 'Dev12345.' }
		})
	})
})
