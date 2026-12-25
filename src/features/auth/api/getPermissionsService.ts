import { api } from '@/shared/api/axios.config'
import { type Permission } from '@/shared/config/permissions'
import { type UserTypeEnum } from '@/entities/user/domain/value-objects/UserType'
import { useAuthStore } from '../model/useAuthStore'

export interface UserPermissionsResponse {
	permissions: Permission[]
	allowedCategoryIds: string[] | null
	userType?: UserTypeEnum | null
}

/**
 * Fetches the permissions, ABAC allowed category scope, and account type for the currently authenticated user.
 */
export const getPermissions = async (): Promise<UserPermissionsResponse> => {
	const response = await api.get<{
		permissions: Permission[]
		allowedCategoryIds?: string[] | null
		userType?: UserTypeEnum | null
	}>('/auth/me/permissions')

	const allowedCategoryIds = Array.isArray(response.data.allowedCategoryIds)
		? response.data.allowedCategoryIds
		: null
	const userType = response.data.userType ?? null

	useAuthStore.getState().setAllowedCategoryIds(allowedCategoryIds)
	if (userType !== null) {
		useAuthStore.getState().setUserType(userType)
	}

	return {
		permissions: response.data.permissions,
		allowedCategoryIds,
		userType
	}
}
