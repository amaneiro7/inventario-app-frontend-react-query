import { useCallback } from 'react'
import { type Permission } from '@/shared/config/permissions'
import { hasRequiredPermission } from '../lib/hasRequiredPermission'
import { useUserPermissions } from './useUserPermissions'

export { hasRequiredPermission }

/**
 * A hook that provides a function to check user permissions.
 *
 * @returns An object containing:
 * - `hasPermission`: A memoized function that returns `true` if the user has the required permission.
 * - `isLoading`: A boolean indicating if the permissions are currently being fetched.
 */
export const usePermissionCheck = () => {
	const { data, isLoading } = useUserPermissions()

	const permissions = data?.permissions

	const hasPermission = useCallback(
		(requiredPermission?: Permission): boolean =>
			hasRequiredPermission(permissions, requiredPermission),
		[permissions]
	)

	return { hasPermission, isLoadingPermissions: isLoading }
}
