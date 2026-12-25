import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { type AxiosError } from 'axios'
import { NotFoundError } from '@/entities/shared/domain/errors/NotFoundError'
import { useFormRoutingContext } from '@/shared/lib/hooks/useFormRoutingContext'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'
import { KnownErrorGetter } from '../../application/KnownErrorUseCases'
import { type KnownErrorDto } from '../../domain/knowledgeBase.types'
import { type DefaultKnownError } from '../reducers/knownErrorFormReducer'
import { KnownErrorHttpRepository } from '../service/KnownErrorHttpRepository'

const repository = new KnownErrorHttpRepository()
const getter = new KnownErrorGetter(repository)

function mapKnownErrorDtoToDefaultState(item: KnownErrorDto): DefaultKnownError {
	return {
		id: item.id,
		code: item.code,
		technicalCode: item.technicalCode ?? '',
		title: item.title,
		symptoms: item.symptoms,
		rootCause: item.rootCause ?? '',
		resolutionSteps: item.resolutionSteps,
		workaround: item.workaround ?? '',
		severity: item.severity,
		status: item.status,
		occurrenceCount: String(item.occurrenceCount ?? 0),
		categoryIds: item.categoryIds ?? [],
		modelIds: item.modelIds ?? [],
		softwareIds: item.softwareIds ?? [],
		operatingSystemFamilyIds: item.operatingSystemFamilyIds ?? [],
		updatedAt: item.updatedAt
	}
}

export function useKnownErrorInitialData(defaultState: DefaultKnownError): {
	initialData: DefaultKnownError
	mode: FormMode
	isLoading: boolean
	isNotFound: boolean
	isError: boolean
	refreshInitialData: () => Promise<void>
	onRetry: () => void
} {
	const { id, location, navigate, mode } = useFormRoutingContext()
	const [resetCounter, setResetCounter] = useState(0)

	const routeKnownError = (location.state as { knownError?: KnownErrorDto } | null)?.knownError
	const initialDataFromState = useMemo(
		() => (routeKnownError ? mapKnownErrorDtoToDefaultState(routeKnownError) : undefined),
		[routeKnownError]
	)

	const {
		data: knownErrorData,
		refetch,
		error,
		isError,
		isLoading
	} = useQuery({
		queryKey: ['known-error', id],
		queryFn: () => {
			if (!id) {
				throw new Error('ID is missing in edit mode.')
			}
			return getter.execute(id)
		},
		enabled: mode === 'edit' && Boolean(id),
		retry: (failureCount, retryError: AxiosError) => {
			if (retryError.response?.status === 404) return false
			if (retryError.response?.status === 401) return failureCount < 2
			return failureCount < 3
		},
		select: data => mapKnownErrorDtoToDefaultState(data)
	})

	useEffect(() => {
		if (mode === 'edit' && !id) {
			navigate('/error', { replace: true })
		}
	}, [mode, id, navigate])

	const initialData = useMemo<DefaultKnownError>(() => {
		if (mode === 'add' || !location.pathname.includes('/known-error')) {
			return resetCounter > 0 ? { ...defaultState, id: undefined } : defaultState
		}
		if (knownErrorData) {
			return knownErrorData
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
		knownErrorData,
		initialDataFromState
	])

	const isNotFound = isError && error instanceof NotFoundError

	const refreshInitialData = useCallback(async () => {
		if (!location.pathname.includes('/known-error')) return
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
		isLoading: mode === 'edit' && isLoading && !initialDataFromState,
		isError,
		isNotFound,
		refreshInitialData,
		onRetry
	}
}
