import { useCallback, useId, useRef, useState } from 'react'
import { ConflictError } from '@/entities/shared/domain/errors/ConflictError'
import type { TodoStatus } from '@/entities/todo/domain/todo.types'
import {
	useClaimTodoMutation,
	useSaveTodoMutation,
	useTodoDetail
} from '@/entities/todo/infra/useTodoQueries'
import type { ModalRef } from '@/shared/ui/Modal/Modal'

interface UseTodoDetailModalProps {
	todoId: string | null
	open: boolean
	canClaim: boolean
}

export function useTodoDetailModal({ todoId, open, canClaim }: UseTodoDetailModalProps) {
	const dialogRef = useRef<ModalRef>(null)
	const titleId = useId()
	const [startImmediately, setStartImmediately] = useState(true)
	const [conflictError, setConflictError] = useState<string | null>(null)

	const detailQuery = useTodoDetail(todoId ?? undefined, open)
	const saveMutation = useSaveTodoMutation()
	const claimMutation = useClaimTodoMutation()

	const todo = detailQuery.data

	const handleStatusChange = useCallback(
		async (nextStatus: TodoStatus) => {
			if (!todo || nextStatus === todo.status) return
			setConflictError(null)
			try {
				await saveMutation.mutateAsync({
					id: todo.id,
					payload: { status: nextStatus, version: todo.version }
				})
			} catch (err) {
				if (err instanceof ConflictError) {
					setConflictError(err.message)
				}
			}
		},
		[todo, saveMutation]
	)

	const handleClaim = useCallback(async () => {
		if (!todo) return
		setConflictError(null)
		await claimMutation.mutateAsync({ id: todo.id, startImmediately })
	}, [todo, claimMutation, startImmediately])

	const reloadAfterConflict = useCallback(() => {
		setConflictError(null)
		void detailQuery.refetch()
	}, [detailQuery])

	const canShowClaim =
		Boolean(todo) && todo?.visibility === 'equipo' && !todo.assignedTo && canClaim

	return {
		dialogRef,
		titleId,
		todo,
		detailQuery,
		startImmediately,
		setStartImmediately,
		conflictError,
		canShowClaim,
		isUpdatingStatus: saveMutation.isPending,
		isClaiming: claimMutation.isPending,
		handleStatusChange,
		handleClaim,
		reloadAfterConflict
	}
}
