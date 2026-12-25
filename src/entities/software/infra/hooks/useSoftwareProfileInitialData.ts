import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { type AxiosError } from 'axios'
import { NotFoundError } from '@/entities/shared/domain/errors/NotFoundError'
import { useFormRoutingContext } from '@/shared/lib/hooks/useFormRoutingContext'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'
import { SoftwareProfileGetter } from '../../application/SoftwareProfileUseCases'
import {
	mapSoftwareProfileDtoToForm,
	type SoftwareProfileDto
} from '../../domain/softwareProfile.types'
import {
	EMPTY_SOFTWARE_PROFILE_ITEM,
	type DefaultSoftwareProfile
} from '../reducers/softwareProfileFormReducer'
import { SoftwareProfileHttpRepository } from '../service/SoftwareProfileHttpRepository'

const repository = new SoftwareProfileHttpRepository()
const getter = new SoftwareProfileGetter(repository)

function mapProfileDtoToDefaultState(profile: SoftwareProfileDto): DefaultSoftwareProfile {
	const mapped = mapSoftwareProfileDtoToForm(profile)
	return {
		...mapped,
		items: mapped.items.length > 0 ? mapped.items : [{ ...EMPTY_SOFTWARE_PROFILE_ITEM }],
		updatedAt: profile.updatedAt
	}
}

export function useSoftwareProfileInitialData(defaultState: DefaultSoftwareProfile): {
	initialData: DefaultSoftwareProfile
	mode: FormMode
	isLoading: boolean
	isNotFound: boolean
	isError: boolean
	refreshInitialData: () => Promise<void>
	onRetry: () => void
} {
	const { id, location, navigate, mode } = useFormRoutingContext()
	const [resetCounter, setResetCounter] = useState(0)

	const routeProfile = (location.state as { softwareProfile?: SoftwareProfileDto } | null)
		?.softwareProfile
	const initialDataFromState = useMemo(
		() => (routeProfile ? mapProfileDtoToDefaultState(routeProfile) : undefined),
		[routeProfile]
	)

	// En edición siempre consultamos al servidor para obtener la `version` fresca y evitar 409.
	const {
		data: profileData,
		refetch,
		error,
		isError,
		isLoading
	} = useQuery({
		queryKey: ['software-profile', id],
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
		select: data => mapProfileDtoToDefaultState(data)
	})

	useEffect(() => {
		if (mode === 'edit' && !id) {
			navigate('/error', { replace: true })
		}
	}, [mode, id, navigate])

	const initialData = useMemo<DefaultSoftwareProfile>(() => {
		if (mode === 'add' || !location.pathname.includes('software-profile')) {
			return resetCounter > 0
				? { ...defaultState, id: undefined, items: [{ ...EMPTY_SOFTWARE_PROFILE_ITEM }] }
				: defaultState
		}
		if (profileData) {
			return profileData
		}
		if (initialDataFromState) {
			return initialDataFromState
		}
		return defaultState
	}, [mode, location.pathname, resetCounter, defaultState, profileData, initialDataFromState])

	const isNotFound = isError && error instanceof NotFoundError

	const refreshInitialData = useCallback(async () => {
		if (!location.pathname.includes('software-profile')) return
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
