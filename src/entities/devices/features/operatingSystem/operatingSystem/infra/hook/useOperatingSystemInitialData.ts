import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { type AxiosError } from 'axios'
import { OperatingSystemGetter } from '../../application/OperatingSystemGetter'
import { adaptOperatingSystemData } from '../../lib/adaptOperatingSystemData'
import { NotFoundError } from '@/entities/shared/domain/errors/NotFoundError'
import { useFormRoutingContext } from '@/shared/lib/hooks/useFormRoutingContext'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'
import { type DefaultOperatingSystem } from '../reducers/operatingSystemFormReducer'
import { OperatingSystemHttpRepository } from '../service/OperatingSystemHttpRepository'

const repository = new OperatingSystemHttpRepository()
const get = new OperatingSystemGetter(repository)

/**
 * `useOperatingSystemInitialData`
 * @function
 * @description Hook personalizado para manejar el estado inicial de una versión de sistema operativo
 * en el formulario de creación/edición.
 */
export function useOperatingSystemInitialData(defaultState: DefaultOperatingSystem): {
	initialData: DefaultOperatingSystem
	mode: FormMode
	isLoading: boolean
	isNotFound: boolean
	isError: boolean
	refreshInitialData: () => void
	onRetry: () => void
} {
	const { id, location, navigate, mode } = useFormRoutingContext()
	const [resetCounter, setResetCounter] = useState(0)

	const routeOperatingSystem = location.state?.operatingSystem
	const initialDataFromState = useMemo(
		() => (routeOperatingSystem ? adaptOperatingSystemData(routeOperatingSystem) : undefined),
		[routeOperatingSystem]
	)

	const {
		data: operatingSystemData,
		refetch,
		error,
		isError,
		isLoading
	} = useQuery({
		queryKey: ['operatingSystem', id],
		queryFn: () => {
			if (!id) {
				throw new Error('ID is missing in edit mode.')
			}
			return get.execute({ id })
		},
		enabled: mode === 'edit' && !!id && !initialDataFromState,
		retry: (failureCount, err: AxiosError) => {
			if (err.response?.status === 404) {
				return false
			}
			if (err.response?.status === 401) {
				return failureCount < 2
			}
			return failureCount < 3
		},
		select: data => adaptOperatingSystemData(data)
	})

	useEffect(() => {
		if (mode === 'edit' && !id) {
			navigate('/error', { replace: true })
		}
	}, [mode, id, navigate])

	const initialData = useMemo<DefaultOperatingSystem>(() => {
		if (mode === 'add' || !location.pathname.includes('operating-system')) {
			return resetCounter > 0 ? { ...defaultState, id: undefined } : defaultState
		}
		if (operatingSystemData) {
			return operatingSystemData
		}
		if (initialDataFromState) {
			return initialDataFromState
		}
		return defaultState
	}, [
		mode,
		location.pathname,
		resetCounter,
		defaultState,
		operatingSystemData,
		initialDataFromState
	])

	const isNotFound = isError && error instanceof NotFoundError

	const refreshInitialData = useCallback(async () => {
		if (!location.pathname.includes('operating-system')) return
		if (mode === 'add') {
			setResetCounter(c => c + 1)
		} else if (id) {
			await refetch()
		}
	}, [location.pathname, mode, refetch, id])

	const onRetry = useCallback(() => {
		void refetch()
	}, [refetch])

	return {
		mode,
		initialData,
		isLoading,
		isError,
		isNotFound,
		refreshInitialData,
		onRetry
	}
}
