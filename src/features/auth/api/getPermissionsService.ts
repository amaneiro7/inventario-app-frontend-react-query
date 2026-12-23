import { api } from '@/shared/api/axios.config'
import { type Permission } from '@/shared/config/permissions'
import { useAuthStore } from '../model/useAuthStore'

export interface UserPermissionsResponse {
	permissions: Permission[]
	allowedCategoryIds: string[] | null
}

/**
 * Fetches the permissions and ABAC allowed category scope for the currently authenticated user.
 */
export const getPermissions = async (): Promise<UserPermissionsResponse> => {
	const response = await api.get<{
		permissions: Permission[]
		allowedCategoryIds?: string[] | null
	}>('/auth/me/permissions')

	const allowedCategoryIds = Array.isArray(response.data.allowedCategoryIds)
		? response.data.allowedCategoryIds
		: null

	useAuthStore.getState().setAllowedCategoryIds(allowedCategoryIds)

	return {
		permissions: response.data.permissions,
		allowedCategoryIds
	}
}
