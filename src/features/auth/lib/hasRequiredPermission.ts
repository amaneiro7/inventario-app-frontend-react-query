import { type Permission } from '@/shared/config/permissions'

/**
 * Función pura que verifica si un conjunto de permisos incluye el permiso requerido.
 */
export const hasRequiredPermission = (
	permissions: readonly Permission[] | undefined,
	requiredPermission?: Permission | null
): boolean => {
	if (requiredPermission === undefined || requiredPermission === null) {
		return true
	}
	return permissions?.includes(requiredPermission) ?? false
}
