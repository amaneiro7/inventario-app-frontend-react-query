import { useCallback } from 'react'
import { type Permission } from '@/shared/config/permissions'
import { isCategoryAllowed as checkCategoryAllowed } from '../lib/allowedCategories'
import { hasRequiredPermission } from '../lib/hasRequiredPermission'
import { useUserPermissions } from './useUserPermissions'

export { hasRequiredPermission }

/**
 * A hook that provides functions to check user permissions and ABAC category scope.
 *
 * @returns An object containing:
 * - `hasPermission`: A memoized function that returns `true` if the user has the required permission.
 * - `allowedCategoryIds`: Array of allowed category IDs, or `null` when unrestricted.
 * - `isCategoryAllowed`: A memoized function checking if a category ID is permitted.
 * - `isLoadingPermissions`: A boolean indicating if the permissions are currently being fetched.
 */
export const usePermissionCheck = () => {
	const { data, isLoading } = useUserPermissions()

	const permissions = data?.permissions
	const allowedCategoryIds = data?.allowedCategoryIds ?? null

	const hasPermission = useCallback(
		(requiredPermission?: Permission): boolean =>
			hasRequiredPermission(permissions, requiredPermission),
		[permissions]
	)

	const isCategoryAllowed = useCallback(
		(categoryId: string): boolean => checkCategoryAllowed(categoryId, allowedCategoryIds),
		[allowedCategoryIds]
	)

	return { hasPermission, allowedCategoryIds, isCategoryAllowed, isLoadingPermissions: isLoading }
}
