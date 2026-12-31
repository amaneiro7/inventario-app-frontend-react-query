import { memo, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { PauseCircle } from 'lucide-react'
import { useGetAllAppSettings } from '@/entities/appSettings/infra/hook/useGetAllAppSettings'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { PERMISSIONS } from '@/shared/config/permissions'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'

export type MonitoringScope = 'device' | 'location'

interface MonitoringDisabledBannerProps {
	scope: MonitoringScope
	/** Permite pasar el estado directamente desde el endpoint de monitoreo cuando esté disponible. */
	isEnabledOverride?: boolean
}

const SCOPE_COPY: Record<MonitoringScope, { group: string; title: string }> = {
	device: {
		group: 'device_monitoring',
		title: 'Monitoreo automático de dispositivos desactivado'
	},
	location: {
		group: 'location_monitoring',
		title: 'Monitoreo automático de ubicaciones desactivado'
	}
}

export const MonitoringDisabledBanner = memo(
	({ scope, isEnabledOverride }: MonitoringDisabledBannerProps) => {
		const { hasPermission } = usePermissionCheck()
		const canReadSettings = hasPermission(PERMISSIONS.SETTINGS.READ_LIST)
		const { data: settings } = useGetAllAppSettings(
			isEnabledOverride === undefined && canReadSettings
		)

		const isDisabled = useMemo(() => {
			if (isEnabledOverride !== undefined) {
				return !isEnabledOverride
			}
			if (!settings) return false

			const { group } = SCOPE_COPY[scope]
			const toggleSetting = settings.find(
				item =>
					item.group === group &&
					item.type === 'boolean' &&
					/(ENABLE|ACTIVE)/i.test(item.key)
			)

			return toggleSetting ? toggleSetting.value === 'false' : false
		}, [isEnabledOverride, settings, scope])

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
