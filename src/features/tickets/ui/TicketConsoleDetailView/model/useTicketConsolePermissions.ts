import { use } from 'react'
import { AuthContext } from '@/app/providers/AuthContext'
import { TicketStatusEnum } from '@/entities/ticket/domain/ticket.enums'
import type { TicketDetailDto } from '@/entities/ticket/domain/ticket.types'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { PERMISSIONS } from '@/shared/config/permissions'

/**
 * Evalúa permisos y banderas de estado del ticket en la vista de detalle de consola.
 */
export function useTicketConsolePermissions(ticket?: TicketDetailDto | null) {
	const {
		auth: { user }
	} = use(AuthContext)
	const { hasPermission } = usePermissionCheck()

	const canReadOwn = hasPermission(PERMISSIONS.TICKETS.READ_OWN)
	const canClaim = hasPermission(PERMISSIONS.TICKETS.CLAIM)
	const canAssign = hasPermission(PERMISSIONS.TICKETS.ASSIGN)
	const canUpdate = hasPermission(PERMISSIONS.TICKETS.UPDATE)
	const canRedirect = hasPermission(PERMISSIONS.TICKETS.REDIRECT)
	const canResolve = hasPermission(PERMISSIONS.TICKETS.RESOLVE)
	const canClose = hasPermission(PERMISSIONS.TICKETS.CLOSE)
	const canCancel = hasPermission(PERMISSIONS.TICKETS.CANCEL)
	const canApprove = hasPermission(PERMISSIONS.TICKETS.APPROVE)
	const canCommentInternal = hasPermission(PERMISSIONS.TICKETS.COMMENT_INTERNAL)
	const isAdmin =
		Number(user?.roleId) === 1 || hasPermission(PERMISSIONS.ADMIN.CLEAR_CACHE)

	const status = ticket?.status
	const isTerminal =
		status === TicketStatusEnum.CLOSED || status === TicketStatusEnum.CANCELLED
	const isResolved = status === TicketStatusEnum.RESOLVED
	const isPendingApproval = status === TicketStatusEnum.PENDING_APPROVAL
	const isWaitingUser = status === TicketStatusEnum.WAITING_USER
	const isOpenOrInProgress =
		status === TicketStatusEnum.OPEN || status === TicketStatusEnum.IN_PROGRESS

	const isSelfClaimBlocked =
		ticket?.template?.allowSelfClaim === false && !canAssign && !isAdmin
	const isOwner = Boolean(user?.id && ticket?.requesterUserId === user.id)

	return {
		canClaim,
		canAssign,
		canUpdate,
		canRedirect,
		canResolve,
		canClose,
		canCancel,
		canApprove,
		canCommentInternal,
		isTerminal,
		isResolved,
		isPendingApproval,
		isWaitingUser,
		isOpenOrInProgress,
		isSelfClaimBlocked,
		canPauseOrChecklist: canResolve || canAssign,
		canResumeOrReopen: canResolve || canAssign || (canReadOwn && isOwner),
		canChangePriority: canAssign || canResolve
	}
}
