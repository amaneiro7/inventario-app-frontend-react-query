import { useCallback, useMemo } from 'react'
import { useMutation } from '@tanstack/react-query'
import { ShipmentCreator } from '@/entities/shipment/application/ShipmentCreator'
import { type ShipmentParams } from '@/entities/shipment/domain/dto/Shipment.dto'
import {
	type DefaultShipment,
	initialShipmentState,
	shipmentFormReducer
} from '@/entities/shipment/infra/reducers/shipmentFormReducers'
import { ShipmentHttpRepository } from '@/entities/shipment/infra/service/ShipmentHttpRepository'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { useFormHandler } from '@/shared/lib/hooks/useFormHandler'
import { useShipmentInitialData } from './useShipmentInitialData'

export function useCreateShipment(defaultState?: DefaultShipment) {
	const events = useAuthStore(state => state.events)
	const repository = useMemo(() => new ShipmentHttpRepository(), [])
	const shipmentCreator = useMemo(() => new ShipmentCreator(repository), [repository])

	const {
		initialData,
		shipmentData,
		mode,
		refreshInitialData,
		isError,
		isNotFound,
		isLoading,
		onRetry
	} = useShipmentInitialData(defaultState ?? initialShipmentState.formData)

	const saveMutation = useMutation({
		mutationFn: (data: ShipmentParams) => shipmentCreator.create(data),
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

	const shipmentSaveFn = useCallback(
		async (data: ShipmentParams) => {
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
		entityName: 'shipments',
		initialState: initialShipmentState,
		reducer: shipmentFormReducer,
		initialData,
		saveFn: shipmentSaveFn,
		refreshInitialData
	})

	return {
		key,
		formData,
		shipmentData,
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
