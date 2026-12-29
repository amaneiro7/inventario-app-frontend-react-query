import { use } from 'react';
import { AuthContext } from '@/app/providers/AuthContext';
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { PERMISSIONS } from '@/shared/config/permissions'
import type { ModeTicketCreateModal } from '../index';


export const useTicketPermissions = ({ mode }: { mode: ModeTicketCreateModal }) => {
	const {
		auth: { user }
	} = use(AuthContext)

	const { hasPermission } = usePermissionCheck()

	const canCreateOnBehalf = hasPermission(PERMISSIONS.TICKETS.CREATE_ON_BEHALF)
	const canReadList = hasPermission(PERMISSIONS.TICKETS.READ_LIST)
	const canReadEmployeeDetail = hasPermission(PERMISSIONS.EMPLOYEES.READ)
	const canLookupEmployees = mode === 'console' && (canCreateOnBehalf || canReadList)
	
	return {
		user,
		canCreateOnBehalf,
		canReadList,
		canReadEmployeeDetail,
		canLookupEmployees
	}
}
