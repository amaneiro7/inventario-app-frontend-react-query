import { EnumValueObject } from '@/entities/shared/domain/value-objects/EnumValueObject'
import { InvalidArgumentError } from '@/entities/shared/domain/value-objects/InvalidArgumentError'
import { UserStatusEnum } from './UserStatus'

export enum UserTypeEnum {
	STAFF = 'STAFF',
	PORTAL = 'PORTAL',
	SYSTEM = 'SYSTEM'
}

export const USER_TYPE_LABELS: Record<UserTypeEnum, string> = {
	[UserTypeEnum.STAFF]: 'Staff TI',
	[UserTypeEnum.PORTAL]: 'Portal',
	[UserTypeEnum.SYSTEM]: 'Sistema'
}

export const USER_TYPE_BADGE_VARIANT: Record<UserTypeEnum, 'info-soft' | 'warning-soft' | 'neutral'> =
	{
		[UserTypeEnum.STAFF]: 'info-soft',
		[UserTypeEnum.PORTAL]: 'warning-soft',
		[UserTypeEnum.SYSTEM]: 'neutral'
	}

export const USER_STATUS_LABELS: Record<UserStatusEnum, string> = {
	[UserStatusEnum.ACTIVE]: 'Activo',
	[UserStatusEnum.SUSPENDED]: 'Suspendido',
	[UserStatusEnum.LOCKED]: 'Bloqueado'
}

export const USER_STATUS_BADGE_VARIANT: Record<
	UserStatusEnum,
	'success-soft' | 'danger-soft' | 'warning-soft'
> = {
	[UserStatusEnum.ACTIVE]: 'success-soft',
	[UserStatusEnum.SUSPENDED]: 'danger-soft',
	[UserStatusEnum.LOCKED]: 'warning-soft'
}

export class UserType extends EnumValueObject<UserTypeEnum> {
	constructor(value: UserTypeEnum) {
		super(value, Object.values(UserTypeEnum))
	}

	protected throwErrorForInvalidValue(value: UserTypeEnum): void {
		throw new InvalidArgumentError(`El tipo de usuario '${value}' es inválido.`)
	}
}
