import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useFormHandler } from '@/shared/lib/hooks/useFormHandler'
import { MigrationRuleCreator } from '../../application/MigrationRuleCreator'
import { type MigrationRuleParams } from '../../domain/dto/MigrationRule.dto'
import {
	initialMigrationRuleState,
	migrationRuleFormReducer
} from '../reducers/migrationRuleFormReducer'
import { MigrationRuleHttpRepository } from '../service/MigrationRuleHttpRepository'
import { useMigrationRuleInitialData } from './useMigrationRuleInitialData'

export function useCreateMigrationRule(defaultState?: MigrationRuleParams) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new MigrationRuleHttpRepository(), [])
	const migrationRuleCreator = useMemo(
		() => new MigrationRuleCreator(repository),
		[repository]
	)

	const { initialData, mode, refreshInitialData, isError, isNotFound, isLoading, onRetry } =
		useMigrationRuleInitialData(defaultState ?? initialMigrationRuleState.formData)

	const saveMutation = useMutation({
		mutationFn: (data: MigrationRuleParams) => migrationRuleCreator.create(data),
		onMutate: () => {
			events.notify({ type: 'loading' })
		},
		onSuccess: result => {
			events.notify({ type: 'success', message: result.message })
		},
		onError: error => {
			const errorMessage = error instanceof Error ? error.message : String(error)
			events.notify({ type: 'error', message: errorMessage })
		}
	})

	const migrationRuleSaveFn = useCallback(
		async (data: MigrationRuleParams) => {
			return await saveMutation.mutateAsync(data)
		},
		[saveMutation]
	)

	const {
		discardChanges,
		handleSubmit,
		handleChange,
		key,
		formData,
		errors,
		hasChanges,
		isSubmitting,
		disabled,
		required,
		submitError
	} = useFormHandler({
		entityName: 'migrationRules',
		initialState: initialMigrationRuleState,
		reducer: migrationRuleFormReducer,
		initialData,
		saveFn: migrationRuleSaveFn,
		refreshInitialData
	})

	return {
		key,
		formData,
		mode,
		errors,
		disabled,
		required,
		isError,
		isLoading,
		isSubmitting: isSubmitting || saveMutation.isPending,
		isNotFound,
		hasChanges,
		submitError,
		onRetry,
		discardChanges,
		handleSubmit,
		handleChange
	}
}
