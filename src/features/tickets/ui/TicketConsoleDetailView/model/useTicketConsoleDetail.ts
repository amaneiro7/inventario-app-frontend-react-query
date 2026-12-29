import { useCallback, useState } from 'react'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import { ForbiddenError } from '@/entities/shared/domain/errors/ForbiddenError'
import { TicketPriorityEnum } from '@/entities/ticket/domain/ticket.enums'
import {
	useAddTicketComment,
	useClaimTicket,
	useCloseTicket,
	useResumeTicket,
	useTicketDetail,
	useToggleTicketChecklistItem,
	useUpdateTicket
} from '@/entities/ticket/infra/useTicketQueries'
import type { TicketConsoleAction } from '../../TicketActionModals'

/**
 * Orquesta consulta de detalle, alertas de conflicto/permiso y mutaciones del ticket en consola.
 */
export function useTicketConsoleDetail(ticketId: string, canCommentInternal: boolean) {
	const { data: ticket, isLoading, isError, refetch, isFetching } = useTicketDetail(ticketId)

	const [activeAction, setActiveAction] = useState<TicketConsoleAction | null>(null)
	const [commentBody, setCommentBody] = useState('')
	const [isInternalComment, setIsInternalComment] = useState(false)
	const [conflictAlert, setConflictAlert] = useState<string | null>(null)
	const [forbiddenClaimAlert, setForbiddenClaimAlert] = useState<string | null>(null)

	const claimMutation = useClaimTicket()
	const resumeMutation = useResumeTicket()
	const closeMutation = useCloseTicket()
	const updateMutation = useUpdateTicket()
	const addCommentMutation = useAddTicketComment()
	const toggleChecklistMutation = useToggleTicketChecklistItem()

	const handleActionError = useCallback((error: unknown, isClaim = false) => {
		if (error instanceof ConflictError) {
			setConflictAlert(
				error.message ||
					'Este ticket fue modificado por otro usuario. Recarga los datos antes de continuar.'
			)
		} else if (isClaim && error instanceof ForbiddenError) {
			setForbiddenClaimAlert(
				error.message ||
					'No puedes tomar este ticket porque pertenece a otra unidad y la plantilla no permite resolución de primer contacto (allowFirstContactResolution: false). Usa Asignar o Redirigir.'
			)
		}
	}, [])

	const handleRefetch = useCallback(() => {
		setConflictAlert(null)
		setForbiddenClaimAlert(null)
		void refetch()
	}, [refetch])

	const handleClaim = useCallback(async () => {
		if (!ticket) return
		setForbiddenClaimAlert(null)
		setConflictAlert(null)
		try {
			await claimMutation.mutateAsync({
				id: ticket.id,
				payload: { version: ticket.version }
			})
		} catch (error) {
			handleActionError(error, true)
		}
	}, [ticket, claimMutation, handleActionError])

	const handleResume = useCallback(async () => {
		if (!ticket) return
		setConflictAlert(null)
		try {
			await resumeMutation.mutateAsync({
				id: ticket.id,
				payload: { version: ticket.version }
			})
		} catch (error) {
			handleActionError(error)
		}
	}, [ticket, resumeMutation, handleActionError])

	const handleCloseTicket = useCallback(async () => {
		if (!ticket) return
		setConflictAlert(null)
		try {
			await closeMutation.mutateAsync({
				id: ticket.id,
				payload: { version: ticket.version }
			})
		} catch (error) {
			handleActionError(error)
		}
	}, [ticket, closeMutation, handleActionError])

	const handlePriorityChange = useCallback(
		async (nextPriority: TicketPriorityEnum) => {
			if (!ticket || nextPriority === ticket.priority) return
			setConflictAlert(null)
			try {
				await updateMutation.mutateAsync({
					id: ticket.id,
					payload: { priority: nextPriority, version: ticket.version }
				})
			} catch (error) {
				handleActionError(error)
			}
		},
		[ticket, updateMutation, handleActionError]
	)

	const handleCommentSubmit = useCallback(
		async (event: React.FormEvent) => {
			event.preventDefault()
			if (!ticket || !commentBody.trim()) return
			try {
				await addCommentMutation.mutateAsync({
					ticketId: ticket.id,
					payload: {
						body: commentBody.trim(),
						isInternal: canCommentInternal ? isInternalComment : false
					}
				})
				setCommentBody('')
				setIsInternalComment(false)
			} catch (error) {
				handleActionError(error)
			}
		},
		[ticket, commentBody, canCommentInternal, isInternalComment, addCommentMutation, handleActionError]
	)

	const handleToggleChecklist = useCallback(
		(itemId: string, isCompleted: boolean) => {
			if (!ticket) return
			toggleChecklistMutation.mutate({
				ticketId: ticket.id,
				itemId,
				payload: { isCompleted }
			})
		},
		[ticket, toggleChecklistMutation]
	)

	return {
		ticket,
		isLoading,
		isError,
		isFetching,
		activeAction,
		setActiveAction,
		commentBody,
		setCommentBody,
		isInternalComment,
		setIsInternalComment,
		conflictAlert,
		forbiddenClaimAlert,
		isClaiming: claimMutation.isPending,
		isResuming: resumeMutation.isPending,
		isClosing: closeMutation.isPending,
		isUpdatingPriority: updateMutation.isPending,
		isAddingComment: addCommentMutation.isPending,
		isTogglingChecklist: toggleChecklistMutation.isPending,
		handleActionError,
		handleRefetch,
		handleClaim,
		handleResume,
		handleCloseTicket,
		handlePriorityChange,
		handleCommentSubmit,
		handleToggleChecklist
	}
}
