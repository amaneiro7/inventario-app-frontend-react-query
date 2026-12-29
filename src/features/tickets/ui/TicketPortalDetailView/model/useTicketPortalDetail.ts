import { useState } from 'react'
import { TicketStatusEnum } from '@/entities/ticket/domain/ticket.enums'
import {
	useAddTicketComment,
	useCancelTicket,
	useCloseTicket,
	useReopenTicket,
	useResumeTicket,
	useTicketDetail
} from '@/entities/ticket/infra/useTicketQueries'

/**
 * Encapsula la carga del detalle del ticket en el portal y sus acciones
 * (comentar, cancelar, confirmar cierre, reabrir y reanudar).
 */
export const useTicketPortalDetail = (ticketId: string) => {
	const { data: ticket, isLoading, isError } = useTicketDetail(ticketId)

	const [commentBody, setCommentBody] = useState('')
	const [showReopenForm, setShowReopenForm] = useState(false)
	const [reopenReason, setReopenReason] = useState('')
	const [showCancelForm, setShowCancelForm] = useState(false)
	const [cancelReason, setCancelReason] = useState('')

	const addComment = useAddTicketComment()
	const closeTicket = useCloseTicket()
	const reopenTicket = useReopenTicket()
	const resumeTicket = useResumeTicket()
	const cancelTicket = useCancelTicket()

	const isClosedOrCancelled =
		ticket?.status === TicketStatusEnum.CLOSED || ticket?.status === TicketStatusEnum.CANCELLED
	const publicComments = ticket ? ticket.comments.filter(comment => !comment.isInternal) : []
	const customFieldEntries = ticket
		? Object.entries(ticket.customFields ?? {}).filter(
				([, val]) => val !== undefined && val !== null && val !== ''
			)
		: []

	const handleCommentSubmit = async (event: React.FormEvent) => {
		event.preventDefault()
		if (!ticket || !commentBody.trim()) return
		try {
			await addComment.mutateAsync({
				ticketId: ticket.id,
				payload: { body: commentBody.trim(), isInternal: false }
			})
			setCommentBody('')
		} catch {
			// Notificado por el hook
		}
	}

	const handleConfirmClose = async () => {
		if (!ticket) return
		try {
			await closeTicket.mutateAsync({
				id: ticket.id,
				payload: { version: ticket.version }
			})
		} catch {
			// Notificado por el hook
		}
	}

	const handleReopenSubmit = async (event: React.FormEvent) => {
		event.preventDefault()
		if (!ticket) return
		try {
			await reopenTicket.mutateAsync({
				id: ticket.id,
				payload: { reason: reopenReason.trim() || undefined, version: ticket.version }
			})
			setReopenReason('')
			setShowReopenForm(false)
		} catch {
			// Notificado por el hook
		}
	}

	const handleResume = async () => {
		if (!ticket) return
		try {
			await resumeTicket.mutateAsync({
				id: ticket.id,
				payload: { version: ticket.version }
			})
		} catch {
			// Notificado por el hook
		}
	}

	const handleCancelSubmit = async (event: React.FormEvent) => {
		event.preventDefault()
		if (!ticket || !cancelReason.trim()) return
		try {
			await cancelTicket.mutateAsync({
				id: ticket.id,
				payload: { reason: cancelReason.trim(), version: ticket.version }
			})
			setCancelReason('')
			setShowCancelForm(false)
		} catch {
			// Notificado por el hook
		}
	}

	return {
		ticket,
		isLoading,
		isError,
		isClosedOrCancelled,
		publicComments,
		customFieldEntries,
		commentBody,
		setCommentBody,
		isAddingComment: addComment.isPending,
		handleCommentSubmit,
		isClosing: closeTicket.isPending,
		handleConfirmClose,
		showReopenForm,
		setShowReopenForm,
		reopenReason,
		setReopenReason,
		isReopening: reopenTicket.isPending,
		handleReopenSubmit,
		isResuming: resumeTicket.isPending,
		handleResume,
		showCancelForm,
		setShowCancelForm,
		cancelReason,
		setCancelReason,
		isCancelling: cancelTicket.isPending,
		handleCancelSubmit
	}
}
