import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { BrandCreator } from '@/entities/brand/application/BrandCreator'
import { BrandHttpRepository } from '@/entities/brand/infra/service/BrandHttpRepository'
import {
	initialBrandState,
	brandFormReducer,
	type DefaultBrand
} from '@/entities/brand/infra/reducers/brandFormReducer'
import { type BrandParams } from '@/entities/brand/domain/dto/Brand.dto'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useFormHandler } from '@/shared/lib/hooks/useFormHandler'
import { useBrandInitialData } from './useBrandInitialData'

/**
 * `useCreateBrand`
 * @function
 * @description Hook de infraestructura para crear y actualizar marcas.
 * Orquesta `BrandCreator` mediante `useMutation`, manteniendo notificaciones
 * de UI e invalidación de caché en la capa de infraestructura.
 */
export function useCreateBrand(defaultState?: DefaultBrand) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new BrandHttpRepository(), [])
	const brandCreator = useMemo(() => new BrandCreator(repository), [repository])

	const { initialData, mode, refreshInitialData, isError, isNotFound, isLoading, onRetry } =
		useBrandInitialData(defaultState ?? initialBrandState.formData)

	const saveMutation = useMutation({
		mutationFn: (data: BrandParams) => brandCreator.create(data),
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

	const brandSaveFn = useCallback(
		async (data: BrandParams) => {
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
		submitError,
		isConflictError,
		reloadAfterConflict
	} = useFormHandler({
		entityName: 'brands',
		initialState: initialBrandState,
		reducer: brandFormReducer,
		initialData,
		saveFn: brandSaveFn,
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
		isConflictError,
		reloadAfterConflict,
		onRetry,
		discardChanges,
		handleSubmit,
		handleChange
	}
}
