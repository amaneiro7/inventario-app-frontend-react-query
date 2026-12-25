import { use, useMemo } from 'react'
import { AuthContext } from '@/app/providers/AuthContext'

export interface AnalystDefaults {
	nombre: string
	ci: string
}

export const useAnalystDefaults = (): AnalystDefaults => {
	const authContext = use(AuthContext)
	const technician = authContext?.auth?.user?.employee
	const name = technician?.name
	const lastName = technician?.lastName
	const cedula = technician?.cedula

	return useMemo(
		() => ({
			nombre: [name, lastName].filter(Boolean).join(' '),
			ci: cedula !== undefined && cedula !== null ? String(cedula) : ''
		}),
		[name, lastName, cedula]
	)
}
