import { useCallback, useMemo, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useFormHandler } from '@/shared/lib/hooks/useFormHandler'
import { queryClient } from '@/shared/lib/queryClient'
import { ManualCreator } from '../../application/ManualUseCases'
import {
	initialManualState,
	manualFormReducer,
	type DefaultManual
} from '../reducers/manualFormReducer'
import { ManualHttpRepository } from '../service/ManualHttpRepository'
import { KB_QUERY_KEYS } from '../useKnowledgeBaseQueries'
import { useManualInitialData } from './useManualInitialData'

export function useCreateManual(defaultState?: DefaultManual) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new ManualHttpRepository(), [])
	const creator = useMemo(() => new ManualCreator(repository), [repository])
	const [selectedFile, setSelectedFile] = useState<File | null>(null)

	const { initialData, mode, refreshInitialData, isError, isNotFound, isLoading, onRetry } =
		useManualInitialData(defaultState ?? initialManualState.formData)

	const saveMutation = useMutation({
		mutationFn: async (data: DefaultManual) => {
			return await creator.createFromForm({
				...data,
				file: selectedFile
			})
		},
		onMutate: () => {
			events.notify({ type: 'loading' })
		},
		onSuccess: result => {
			setSelectedFile(null)
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.manuals })
			void queryClient.invalidateQueries({ queryKey: KB_QUERY_KEYS.dashboard })
			if (initialData.id) {
				void queryClient.invalidateQueries({ queryKey: ['manual', initialData.id] })
			}
			events.notify({
				type: 'success',
				message: result.message || 'Manual guardado correctamente.'
			})
		},
		onError: error => {
			const message =
				error instanceof Error ? error.message : 'No se pudo guardar el manual.'
			events.notify({ type: 'error', message })
		}
	})

	const saveFn = useCallback(
		async (data: DefaultManual) => {
			return await saveMutation.mutateAsync(data)
		},
		[saveMutation]
	)

	const formHandler = useFormHandler({
		entityName: 'manuals',
		initialState: initialManualState,
		reducer: manualFormReducer,
		initialData,
		saveFn,
		refreshInitialData,
		enableDraft: true,
		isLoading
	})

	const handleFileChange = useCallback(
		(file: File | null) => {
			setSelectedFile(file)
			formHandler.handleChange('selectedFileName', file ? file.name : '')
		},
		[formHandler]
	)

	const discardChanges = useCallback(() => {
		setSelectedFile(null)
		formHandler.discardChanges()
	}, [formHandler])

	const restoreDraft = useCallback(() => {
		setSelectedFile(null)
		formHandler.restoreDraft()
	}, [formHandler])

	const reloadAfterConflict = useCallback(async () => {
		setSelectedFile(null)
		if (initialData.id) {
			await queryClient.invalidateQueries({ queryKey: ['manual', initialData.id] })
		}
		await formHandler.reloadAfterConflict()
	}, [formHandler, initialData.id])

	return {
		...formHandler,
		selectedFile,
		handleFileChange,
		discardChanges,
		restoreDraft,
		reloadAfterConflict,
		mode,
		isError,
		isLoading,
		isSubmitting: formHandler.isSubmitting || saveMutation.isPending,
		isNotFound,
		onRetry
	}
}
