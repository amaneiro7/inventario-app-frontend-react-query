import { memo } from 'react'
import { Link } from 'react-router-dom'
import { PauseCircle } from 'lucide-react'
import { useMonitoringStatus } from '@/entities/appSettings/infra/hook/useMonitoringStatus'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { PERMISSIONS } from '@/shared/config/permissions'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'

export type MonitoringScope = 'device' | 'location'

interface MonitoringDisabledBannerProps {
	scope: MonitoringScope
	/** Permite pasar el estado directamente desde el endpoint de monitoreo si ya viene incluido. */
	isEnabledOverride?: boolean
}

const SCOPE_COPY: Record<MonitoringScope, { title: string }> = {
	device: {
		title: 'Monitoreo automático de dispositivos desactivado'
	},
	location: {
		title: 'Monitoreo automático de ubicaciones desactivado'
	}
}

export const MonitoringDisabledBanner = memo(
	({ scope, isEnabledOverride }: MonitoringDisabledBannerProps) => {
		const { hasPermission } = usePermissionCheck()
		const canReadSettings = hasPermission(PERMISSIONS.SETTINGS.READ_LIST)
		const { data: monitoringStatus } = useMonitoringStatus(isEnabledOverride === undefined)

		const scopeConfig =
			scope === 'device'
				? monitoringStatus?.deviceMonitoring
				: monitoringStatus?.locationMonitoring

		const isDisabled =
			isEnabledOverride !== undefined ? !isEnabledOverride : scopeConfig?.enabled === false

		if (!isDisabled) return null

		return (
			<Alert variant="warning" className="mb-4">
				<PauseCircle className="h-4 w-4" aria-hidden="true" />
				<AlertTitle className="flex flex-wrap items-center gap-2">
					<span>{SCOPE_COPY[scope].title}</span>
					<Badge variant="warning-soft" size="sm">
						Pausado
					</Badge>
				</AlertTitle>
				<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
					<span>
						El servicio de sondeo automático está apagado desde la configuración del
						sistema. Los estados mostrados corresponden a la última lectura registrada.
					</span>
					{canReadSettings && (
						<Link
							to="/settings"
							className="text-azul dark:text-azul-300 font-semibold hover:underline"
						>
							Ir a Configuración
						</Link>
					)}
				</AlertDescription>
			</Alert>
		)
	}
)

MonitoringDisabledBanner.displayName = 'MonitoringDisabledBanner'
