import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { queryClient } from '@/shared/lib/queryClient'
import { PermissionRemover } from '../../application/PermissionRemover'
import { PermissionHttpRepository } from '../service/PermissionHttpRepository'

export const useDeletePermission = () => {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new PermissionHttpRepository(), [])
	const permissionRemover = useMemo(() => new PermissionRemover(repository), [repository])

	const deleteMutation = useMutation({
		mutationFn: (id: string) => permissionRemover.execute({ id }),
		onMutate: () => {
			events.notify({ type: 'loading' })
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: ['permissions'] })
			events.notify({ type: 'success', message: 'Eliminación exitosa.' })
		},
		onError: error => {
			const errorMessage = error instanceof Error ? error.message : String(error)
			events.notify({ type: 'error', message: errorMessage })
		}
	})

	const handleRemove = useCallback(
		async (id: string) => {
			await deleteMutation.mutateAsync(id)
		},
		[deleteMutation]
	)

	return { handleRemove, isPending: deleteMutation.isPending }
}
