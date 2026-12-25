import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { EmployeeHttpRepository } from '../service/EmployeeHttpRepository'
import { EmployeeGetter } from '../../application/EmployeeGetter'
import { useFormRoutingContext } from '@/shared/lib/hooks/useFormRoutingContext'
import { NotFoundError } from '@/entities/shared/domain/errors/NotFoundError'
import { mapEmployeeToState } from '../../lib/mapEmployeeToState'
import { type AxiosError } from 'axios'
import { type FormMode } from '@/shared/lib/hooks/useGetFormMode'
import { type DefaultEmployee } from '../reducers/employeeFormReducer'
import { type EmployeeDto } from '../../domain/dto/Employee.dto'

const repository = new EmployeeHttpRepository()
const get = new EmployeeGetter(repository)

/**
 * A React hook that manages the initial state for the employee form.
 * It fetches employee data if in 'edit' mode and an ID is present, or initializes with default state.
 * It also provides a way to reset the form state.
 *
 * @param defaultState - The default initial state for the employee form.
 * @returns An object containing the initial state, a reset function, the form mode, and a loading indicator.
 */
export function useEmployeeInitialData(defaultState: DefaultEmployee): {
	initialData: DefaultEmployee
	employeeData: EmployeeDto | undefined
	mode: FormMode
	isLoading: boolean
	isNotFound: boolean
	isError: boolean
	refreshInitialData: () => Promise<void>
	onRetry: () => void
} {
	const { id, location, navigate, mode } = useFormRoutingContext()
	const [resetCounter, setResetCounter] = useState(0)
	const [forceApiFetch, setForceApiFetch] = useState(false)

	const routeEmployee = location.state?.employee
	const initialDataFromState = useMemo(
		() => (routeEmployee ? mapEmployeeToState(routeEmployee).mappedData : undefined),
		[routeEmployee]
	)

	const { data, refetch, error, isError, isLoading } = useQuery({
		queryKey: ['employee', id],
		queryFn: () => {
			if (!id) {
				// El chequeo de !id es crucial aquí si quieres tipar el error.
				throw new Error('ID is missing in edit mode.')
			}
			return get.execute({ id })
		},
		enabled: mode === 'edit' && !!id && (!initialDataFromState || forceApiFetch),
		retry: (failureCount, retryError: AxiosError) => {
			// No reintentar si es un error 404
			if (retryError.response?.status === 404) {
				return false
			}
			// No reintentar si es un error 401 (el interceptor ya lo maneja, pero un reintento de RQ no haría daño)
			// O si el interceptor falla, permitir que RQ lo intente de nuevo.
			if (retryError.response?.status === 401) {
				return failureCount < 2 // Intentar solo una vez más, por ejemplo
			}
			// Para otros errores, usar el comportamiento por defecto (hasta 3 reintentos)
			return failureCount < 3
		},
		select: employeeDto => mapEmployeeToState(employeeDto)
	})

	useEffect(() => {
		if (mode === 'edit' && !id) {
			navigate('/error', { replace: true })
		}
	}, [mode, id, navigate])

	const initialData = useMemo<DefaultEmployee>(() => {
		if (mode === 'add' || !location.pathname.includes('employee')) {
			return resetCounter > 0 ? { ...defaultState, id: undefined } : defaultState
		}
		if (data) {
			return data.mappedData
		}
		if (initialDataFromState) {
			return initialDataFromState
		}
		return defaultState
	}, [mode, location.pathname, resetCounter, defaultState, data, initialDataFromState])

	const isNotFound = isError && error instanceof NotFoundError

	/**
	 * Resets the form state. If in 'add' mode, it resets to the default state.
	 * If in 'edit' mode, it refetches the employee data to revert changes.
	 */
	const refreshInitialData = useCallback(async () => {
		// Si no estamos en la ruta de empleados, no hace nada.
		if (!location.pathname.includes('employee')) return
		if (mode === 'add') {
			setResetCounter(c => c + 1)
			// Si el modo es agregar, resetea el estado al estado por defecto creando un nuevo objeto.
		} else if (id) {
			// Si el modo es editar, vuelve a obtener los datos del empleado de la API y actualiza el estado.
			setForceApiFetch(true)
			await refetch()
		}
	}, [location.pathname, mode, refetch, id])

	// 6. Función de Reintento
	const onRetry = useCallback(() => {
		void refetch()
	}, [refetch])

	return {
		mode,
		initialData,
		employeeData: data?.originalData,
		isLoading,
		isError,
		isNotFound,
		refreshInitialData,
		onRetry
	}
}
