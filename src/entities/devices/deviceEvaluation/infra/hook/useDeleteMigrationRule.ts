import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { queryClient } from '@/shared/lib/queryClient'
import { MigrationRuleRemover } from '../../application/MigrationRuleRemover'
import { MigrationRuleHttpRepository } from '../service/MigrationRuleHttpRepository'

export const useDeleteMigrationRule = () => {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new MigrationRuleHttpRepository(), [])
	const migrationRuleRemover = useMemo(
		() => new MigrationRuleRemover(repository),
		[repository]
	)

	const deleteMutation = useMutation({
		mutationFn: (id: string) => migrationRuleRemover.execute({ id }),
		onMutate: () => {
			events.notify({ type: 'loading' })
		},
		onSuccess: () => {
			void queryClient.invalidateQueries({ queryKey: ['migrationRules'] })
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
