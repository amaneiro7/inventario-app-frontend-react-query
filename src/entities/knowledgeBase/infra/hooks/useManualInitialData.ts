import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { type AxiosError } from 'axios'
import { NotFoundError } from '@/entities/shared/domain/errors/NotFoundError'
import { useFormRoutingContext } from '@/shared/lib/hooks/useFormRoutingContext'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'
import { ManualGetter } from '../../application/ManualUseCases'
import { hasManualPdf, type ManualDto } from '../../domain/knowledgeBase.types'
import { type DefaultManual } from '../reducers/manualFormReducer'
import { ManualHttpRepository } from '../service/ManualHttpRepository'

const repository = new ManualHttpRepository()
const getter = new ManualGetter(repository)

function mapManualDtoToDefaultState(item: ManualDto): DefaultManual {
	return {
		id: item.id,
		title: item.title,
		slug: item.slug ?? '',
		summary: item.summary ?? '',
		manualType: item.manualType,
		format: item.format,
		content: item.content ?? '',
		documentVersion: item.documentVersion || '1.0',
		status: item.status,
		removeFile: false,
		hasExistingFile: hasManualPdf(item),
		existingFileName: item.fileName ?? null,
		selectedFileName: '',
		categoryIds: item.categoryIds ?? [],
		modelIds: item.modelIds ?? [],
		softwareIds: item.softwareIds ?? [],
		operatingSystemFamilyIds: item.operatingSystemFamilyIds ?? [],
		updatedAt: item.updatedAt
	}
}

export function useManualInitialData(defaultState: DefaultManual): {
	initialData: DefaultManual
	mode: FormMode
	isLoading: boolean
	isNotFound: boolean
	isError: boolean
	refreshInitialData: () => Promise<void>
	onRetry: () => void
} {
	const { id, location, navigate, mode } = useFormRoutingContext()
	const [resetCounter, setResetCounter] = useState(0)

	const routeManual = (location.state as { manual?: ManualDto } | null)?.manual
	const initialDataFromState = useMemo(
		() => (routeManual ? mapManualDtoToDefaultState(routeManual) : undefined),
		[routeManual]
	)

	const {
		data: manualData,
		refetch,
		error,
		isError,
		isLoading
	} = useQuery({
		queryKey: ['manual', id],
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
		select: data => mapManualDtoToDefaultState(data)
	})

	useEffect(() => {
		if (mode === 'edit' && !id) {
			navigate('/error', { replace: true })
		}
	}, [mode, id, navigate])

	const initialData = useMemo<DefaultManual>(() => {
		if (mode === 'add' || !location.pathname.includes('/manual')) {
			return resetCounter > 0
				? { ...defaultState, id: undefined, selectedFileName: '' }
				: defaultState
		}
		if (manualData) {
			return manualData
		}
		if (initialDataFromState) {
			return initialDataFromState
		}
		return defaultState
	}, [mode, location.pathname, resetCounter, defaultState, manualData, initialDataFromState])

	const isNotFound = isError && error instanceof NotFoundError

	const refreshInitialData = useCallback(async () => {
		if (!location.pathname.includes('/manual')) return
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
