import { useMemo, useState } from 'react'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { useKnownErrorsList } from '@/entities/knowledgeBase/infra/useKnowledgeBaseQueries'
import type { TicketDetailDto } from '@/entities/ticket/domain/ticket.types'
import {
	useTicketFullCatalog,
	useTicketPortalCatalog
} from '@/entities/ticket/infra/useTicketCatalogQueries'
import {
	useApproveTicket,
	useAssignTicket,
	useCancelAndCloneTicket,
	useCancelTicket,
	usePauseTicket,
	useRedirectTicket,
	useRejectTicket,
	useReopenTicket,
	useResolveTicket
} from '@/entities/ticket/infra/useTicketQueries'
import { PERMISSIONS } from '@/shared/config/permissions'
import {
	getActionSubmitColor,
	type TicketConsoleAction
} from '../constants/ticketActionConfig'

export interface UseTicketActionFormParams {
	ticket: TicketDetailDto
	activeAction: TicketConsoleAction
	onClose: () => void
	onCloned?: (clonedTicketId: string) => void
	onError?: (error: unknown) => void
}

/**
 * Gestiona permisos, consultas condicionales, estado de formulario y envío
 * para cualquiera de las acciones modales de la consola de tickets.
 */
export const useTicketActionForm = ({
	ticket,
	activeAction,
	onClose,
	onCloned,
	onError
}: UseTicketActionFormParams) => {
	const { hasPermission } = usePermissionCheck()
	const canReadUsers = hasPermission(PERMISSIONS.USERS.READ_LIST)
	const canReadUnidades = hasPermission(PERMISSIONS.UNIDADES.READ_LIST)
	const canReadKnownErrors = hasPermission(PERMISSIONS.KNOWN_ERRORS.READ_LIST)
	const canReadFullCatalog = hasPermission(PERMISSIONS.TICKET_CATALOG.READ_LIST)

	const needsCatalog = activeAction === 'redirect' || activeAction === 'cancelAndClone'

	const { data: fullCatalog } = useTicketFullCatalog(needsCatalog && canReadFullCatalog)
	const { data: portalCatalog } = useTicketPortalCatalog(needsCatalog && !canReadFullCatalog)
	const { data: knownErrorsData } = useKnownErrorsList(
		{ pageSize: 50 },
		activeAction === 'resolve' && canReadKnownErrors
	)

	const catalogAreas = useMemo(
		() => (canReadFullCatalog ? fullCatalog?.areas : portalCatalog?.areas) ?? [],
		[canReadFullCatalog, fullCatalog?.areas, portalCatalog?.areas]
	)

	const knownErrors = knownErrorsData?.data ?? []

	const assignMutation = useAssignTicket()
	const pauseMutation = usePauseTicket()
	const redirectMutation = useRedirectTicket()
	const cancelAndCloneMutation = useCancelAndCloneTicket()
	const resolveMutation = useResolveTicket()
	const reopenMutation = useReopenTicket()
	const cancelMutation = useCancelTicket()
	const approveMutation = useApproveTicket()
	const rejectMutation = useRejectTicket()

	const [assignedToUserId, setAssignedToUserId] = useState(ticket.assignedToUserId ?? '')
	const [assignedUnidadId, setAssignedUnidadId] = useState(ticket.assignedUnidadId ?? '')
	const [templateId, setTemplateId] = useState('')
	const [reason, setReason] = useState('')
	const [resolutionSummary, setResolutionSummary] = useState('')
	const [knownErrorId, setKnownErrorId] = useState(ticket.knownErrorId ?? '')
	const [cloneTitle, setCloneTitle] = useState(ticket.title)
	const [cloneDescription, setCloneDescription] = useState(ticket.description)
	const [localError, setLocalError] = useState<string | null>(null)

	const isPending =
		assignMutation.isPending ||
		pauseMutation.isPending ||
		redirectMutation.isPending ||
		cancelAndCloneMutation.isPending ||
		resolveMutation.isPending ||
		reopenMutation.isPending ||
		cancelMutation.isPending ||
		approveMutation.isPending ||
		rejectMutation.isPending

	const submitColor = getActionSubmitColor(activeAction)

	const handleSubmit = async (event: React.FormEvent) => {
		event.preventDefault()
		setLocalError(null)

		try {
			if (activeAction === 'assign') {
				await assignMutation.mutateAsync({
					id: ticket.id,
					payload: {
						assignedToUserId: assignedToUserId || null,
						assignedUnidadId: assignedUnidadId || undefined,
						version: ticket.version
					}
				})
			} else if (activeAction === 'pause') {
				await pauseMutation.mutateAsync({
					id: ticket.id,
					payload: { reason: reason.trim() || undefined, version: ticket.version }
				})
			} else if (activeAction === 'redirect') {
				if (!templateId) {
					setLocalError('Debes seleccionar la plantilla destino.')
					return
				}
				if (!reason.trim()) {
					setLocalError('Debes indicar el motivo de la redirección.')
					return
				}
				await redirectMutation.mutateAsync({
					id: ticket.id,
					payload: {
						templateId,
						reason: reason.trim(),
						assignedUnidadId: assignedUnidadId || undefined,
						version: ticket.version
					}
				})
			} else if (activeAction === 'cancelAndClone') {
				if (!templateId) {
					setLocalError('Debes seleccionar la plantilla destino.')
					return
				}
				if (!reason.trim()) {
					setLocalError('Debes indicar el motivo para anular y clonar.')
					return
				}
				const result = await cancelAndCloneMutation.mutateAsync({
					id: ticket.id,
					payload: {
						templateId,
						reason: reason.trim(),
						title: cloneTitle.trim() || undefined,
						description: cloneDescription.trim() || undefined,
						version: ticket.version
					}
				})
				onClose()
				if (result.data?.clonedTicket?.id) {
					onCloned?.(result.data.clonedTicket.id)
				}
				return
			} else if (activeAction === 'resolve') {
				if (!resolutionSummary.trim()) {
					setLocalError('Debes escribir el resumen de resolución.')
					return
				}
				await resolveMutation.mutateAsync({
					id: ticket.id,
					payload: {
						resolutionSummary: resolutionSummary.trim(),
						knownErrorId: knownErrorId || null,
						version: ticket.version
					}
				})
			} else if (activeAction === 'reopen') {
				await reopenMutation.mutateAsync({
					id: ticket.id,
					payload: { reason: reason.trim() || undefined, version: ticket.version }
				})
			} else if (activeAction === 'cancel') {
				if (!reason.trim()) {
					setLocalError('Debes indicar el motivo de cancelación.')
					return
				}
				await cancelMutation.mutateAsync({
					id: ticket.id,
					payload: { reason: reason.trim(), version: ticket.version }
				})
			} else if (activeAction === 'approve') {
				await approveMutation.mutateAsync({
					id: ticket.id,
					payload: { comment: reason.trim() || undefined, version: ticket.version }
				})
			} else if (activeAction === 'reject') {
				await rejectMutation.mutateAsync({
					id: ticket.id,
					payload: { comment: reason.trim() || undefined, version: ticket.version }
				})
			}
			onClose()
		} catch (error) {
			onError?.(error)
		}
	}

	return {
		canReadUsers,
		canReadUnidades,
		canReadKnownErrors,
		needsCatalog,
		catalogAreas,
		knownErrors,
		assignedToUserId,
		setAssignedToUserId,
		assignedUnidadId,
		setAssignedUnidadId,
		templateId,
		setTemplateId,
		reason,
		setReason,
		resolutionSummary,
		setResolutionSummary,
		knownErrorId,
		setKnownErrorId,
		cloneTitle,
		setCloneTitle,
		cloneDescription,
		setCloneDescription,
		localError,
		isPending,
		submitColor,
		handleSubmit
	}
}
