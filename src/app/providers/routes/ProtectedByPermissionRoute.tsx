import { Navigate, Outlet } from 'react-router-dom'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { type Permission } from '@/shared/config/permissions'

interface Props {
	permission?: Permission
	anyOfPermissions?: readonly Permission[]
	redirectTo?: string
}

export const ProtectedByPermissionRoute = ({
	permission,
	anyOfPermissions,
	redirectTo = '/403'
}: Props) => {
	const { hasPermission } = usePermissionCheck()

	const hasRequiredPermission = anyOfPermissions?.length
		? anyOfPermissions.some(item => hasPermission(item))
		: hasPermission(permission)

	// 1. Una vez que la carga ha terminado, verificar el permiso.
	if (!hasRequiredPermission) {
		// Si está logueado pero no tiene el permiso, a la página de no autorizado
		return <Navigate to={redirectTo} replace />
	}

	// Si tiene permiso, renderizamos el contenido de la ruta
	return <Outlet />
}
