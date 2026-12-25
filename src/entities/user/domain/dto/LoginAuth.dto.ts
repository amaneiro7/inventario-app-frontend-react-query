import { type LoginUserDto } from './LoginUser.dto'
export type AccessToken = string
export type Message = string

export interface UserAuthDTO {
	user: LoginUserDto
	accessToken: AccessToken
	message: Message
	permissions: string[]
}

export type LoginMethod = 'local' | 'ldap'

export interface LoginParams {
	userNameOrEmail: string
	password: string
	method?: LoginMethod
}
