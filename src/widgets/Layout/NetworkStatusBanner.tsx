import { memo } from 'react'
import { AlertTriangle, ServerCrash, Wifi, WifiOff } from 'lucide-react'
import { useBackendHealth } from '@/shared/lib/hooks/useBackendHealth'
import { useNetworkStatus } from '@/shared/lib/hooks/useNetworkStatus'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'

const HEALTHY_SERVICE_STATES = new Set(['ok', 'up', 'connected', 'healthy'])

/**
 * Banner global no intrusivo que alerta cuando se pierde la conectividad de red/VPN,
 * confirma al restablecerse y muestra avisos si `GET /api/v1/health` reporta estado degradado o caído.
 */
export const NetworkStatusBanner = memo(() => {
	const { isOnline, justReconnected } = useNetworkStatus()
	const backendHealth = useBackendHealth({ enabled: isOnline })

	if (!isOnline) {
		return (
			<div className="mb-4">
				<Alert variant="warning">
					<WifiOff className="h-4 w-4" aria-hidden="true" />
					<AlertTitle>Sin conexión a la red</AlertTitle>
					<AlertDescription>
						Verifica tu conexión a internet o VPN corporativa. Los cambios pendientes no
						se enviarán al servidor hasta recuperar la conectividad.
					</AlertDescription>
				</Alert>
			</div>
		)
	}

	if (justReconnected) {
		return (
			<div className="mb-4">
				<Alert variant="success">
					<Wifi className="h-4 w-4" aria-hidden="true" />
					<AlertTitle>Conexión restablecida</AlertTitle>
					<AlertDescription>
						Ya puedes guardar o recargar la información con normalidad.
					</AlertDescription>
				</Alert>
			</div>
		)
	}

	if (backendHealth && backendHealth.status !== 'ok') {
		const affectedServices = Object.entries(backendHealth.services ?? {})
			.filter(
				([, state]) =>
					typeof state === 'string' && !HEALTHY_SERVICE_STATES.has(state.toLowerCase())
			)
			.map(([service, state]) => `${service}: ${state}`)
			.join(', ')

		const isError = backendHealth.status === 'error'
		return (
			<div className="mb-4">
				<Alert variant={isError ? 'destructive' : 'warning'}>
					{isError ? (
						<ServerCrash className="h-4 w-4" aria-hidden="true" />
					) : (
						<AlertTriangle className="h-4 w-4" aria-hidden="true" />
					)}
					<AlertTitle>
						{isError
							? 'Servicios del servidor no disponibles'
							: 'Rendimiento degradado en el servidor'}
					</AlertTitle>
					<AlertDescription>
						{affectedServices
							? `Servicios afectados: ${affectedServices}.`
							: 'Algunos servicios del backend están presentando incidencias.'}
					</AlertDescription>
				</Alert>
			</div>
		)
	}

	return null
})

NetworkStatusBanner.displayName = 'NetworkStatusBanner'
