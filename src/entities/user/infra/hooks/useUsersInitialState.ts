import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { UserHttpRepository } from '../service/UserHttpRepository'
import { UserGetter } from '../../application/UserGetter'
import { type AxiosError } from 'axios'
import { type DefaultUsers } from '../reducers/usersFormReducer'
import { type LoginUserDto } from '../../domain/dto/LoginUser.dto'

const repository = new UserHttpRepository()
const get = new UserGetter(repository)

const mapUserDtoToState = (user: LoginUserDto): DefaultUsers => ({
	id: user.id,
	userName: user?.employee?.userName,
	email: user?.employee?.email ?? '',
	lastName: user?.employee?.lastName ?? '',
	name: user?.employee?.name ?? '',
	roleId: user.roleId,
	userType: user.userType,
	status: user.status,
	role: user.role,
	employeeId: user.employeeId,
	updatedAt: user.updatedAt,
	lastLoginAt: user?.lastLoginAt,
	lastLoginIp: user?.lastLoginIp,
	passwordChangeAt: user?.passwordChangeAt
})

export function useUserInitialState(defaultState: DefaultUsers): {
	initialState: DefaultUsers
	resetState: () => void
	mode: 'edit' | 'register'
	isLoading: boolean
	isNotFound: boolean
	isError: boolean
	onRetry: () => void
} {
	const { id } = useParams() // Obtiene el ID del usuario de los parámetros de la URL.
	const location = useLocation() // Obtiene la ubicación actual de la URL.
	const navigate = useNavigate() // Función para navegar a otras rutas.

	const mode = location.pathname.includes('register') ? 'register' : 'edit' // Obtiene el modo del formulario (editar o agregar).
	const [resetCounter, setResetCounter] = useState(0)

	// Consulta para obtener los datos del usuario si el modo es editar y no hay datos en el estado de la ubicación.
	const {
		data: userData,
		refetch,
		error,
		isError,
		isLoading
	} = useQuery({
		queryKey: ['users', id], // Clave de la consulta para la caché.
		queryFn: () => (id ? get.execute({ id }) : Promise.reject('ID is missing')), // Función para obtener los datos del usuario.
		enabled: !!id && !location?.state?.user, // Habilita la consulta solo si hay un ID, el modo es editar y no hay datos en el estado de la ubicación.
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
		} // Deshabilita los reintentos automáticos en caso de error.
	})

	useEffect(() => {
		if (mode !== 'register' && !id) {
			navigate('/error')
		}
	}, [mode, id, navigate])

	const locationStateUser = useMemo<DefaultUsers | undefined>(
		() => location?.state?.user as DefaultUsers | undefined,
		[location?.state?.user]
	)

	const initialState = useMemo<DefaultUsers>(() => {
		if (mode === 'register') {
			return resetCounter > 0 ? { ...defaultState, id: undefined } : defaultState
		}
		if (userData) {
			return mapUserDtoToState(userData)
		}
		if (locationStateUser) {
			return locationStateUser
		}
		return defaultState
	}, [mode, resetCounter, defaultState, userData, locationStateUser])

	const isNotFound = Boolean(error?.message?.includes('Recurso no encontrado.'))

	const resetState = useCallback(async () => {
		if (!location.pathname.includes('user-management')) return

		if (mode === 'register') {
			setResetCounter(c => c + 1)
		} else if (id) {
			await refetch()
		}
	}, [location.pathname, mode, refetch, id])

	return {
		mode,
		initialState,
		resetState,
		isLoading,
		isError,
		isNotFound,
		onRetry: refetch
	}
}
