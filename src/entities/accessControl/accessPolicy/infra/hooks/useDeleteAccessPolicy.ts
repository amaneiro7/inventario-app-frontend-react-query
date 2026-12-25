import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { queryClient } from '@/shared/lib/queryClient'
import { AccessPolicyRemover } from '../../application/AccessPolicyRemover'
import { AccessPolicyHttpRepository } from '../service/AccessPolicyHttpRepository'

export const useDeleteAccessPolicy = () => {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new AccessPolicyHttpRepository(), [])
	const accessPolicyRemover = useMemo(() => new AccessPolicyRemover(repository), [repository])

	const deleteMutation = useMutation({
		mutationFn: (id: string) => accessPolicyRemover.execute({ id }),
		onMutate: () => {
			events.notify({ type: 'loading' })
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: ['accessPolicies'] })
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
