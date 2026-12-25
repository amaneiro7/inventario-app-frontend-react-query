import { useCallback, useLayoutEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { isTokenExpired } from '@/shared/lib/utils/isTokenExpired'

export function useAuth() {
	const {
		user,
		userType,
		loading,
		token,
		tempToken,
		login,
		logout,
		refreshTokenValidity,
		getUser,
		setUser,
		setUserType,
		deleteTempToken
	} = useAuthStore()
	const location = useLocation()

	const checkTokenValidity = useCallback(async () => {
		const isTokenMissingOrExpired = !token || isTokenExpired(token)
		// Si el token SÍ existe pero está expirado, entonces lo refrescamos.
		if (isTokenMissingOrExpired) {
			await refreshTokenValidity()
		} else if (!user) {
			// Si el token es válido pero falta el objeto de usuario, lo restauramos
			const cacheUser = getUser()
			setUser(cacheUser ?? null)
			setUserType(cacheUser?.userType ?? null)
		}
	}, [token, user, refreshTokenValidity, getUser, setUser, setUserType])

	useLayoutEffect(() => {
		if (location.pathname === '/login') return
		checkTokenValidity()
	}, [checkTokenValidity, location])

	const isLogged = Boolean(token)
	const effectiveUserType = userType ?? user?.userType ?? null

	return {
		login,
		logout,
		tempToken,
		deleteTempToken,
		user,
		userType: effectiveUserType,
		isLogged,
		isPasswordExpired: Boolean(tempToken),
		isLoginLoading: loading,
		refreshTokenValidity
	}
}
