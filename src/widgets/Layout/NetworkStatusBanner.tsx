import { memo } from 'react'
import { Wifi, WifiOff } from 'lucide-react'
import { useNetworkStatus } from '@/shared/lib/hooks/useNetworkStatus'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'

/**
 * Banner global no intrusivo que alerta cuando se pierde la conectividad de red o VPN
 * y confirma brevemente al restablecerse la conexión.
 */
export const NetworkStatusBanner = memo(() => {
	const { isOnline, justReconnected } = useNetworkStatus()

	if (isOnline && !justReconnected) {
		return null
	}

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
})

NetworkStatusBanner.displayName = 'NetworkStatusBanner'
