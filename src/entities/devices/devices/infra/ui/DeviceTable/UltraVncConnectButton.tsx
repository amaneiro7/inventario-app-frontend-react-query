import { memo } from 'react'
import { ScreenShare } from 'lucide-react'
import { FEATURE_FLAGS } from '@/shared/config/featureFlags'
import Button from '@/shared/ui/Button'
import { downloadUltraVncFile, resolveUltraVncTarget } from '../../../lib/ultraVnc'

interface UltraVncConnectButtonProps {
	ipAddress?: string | null
	computerName?: string | null
	serial?: string | null
	enabled?: boolean
}

/**
 * Botón que genera y descarga un archivo `.vnc` para abrir una sesión remota con UltraVNC.
 * Controlado por el feature flag `VITE_ENABLE_ULTRAVNC` (desactivado por defecto).
 */
export const UltraVncConnectButton = memo(
	({
		ipAddress,
		computerName,
		serial,
		enabled = FEATURE_FLAGS.ultraVnc
	}: UltraVncConnectButtonProps) => {
		if (!enabled) return null

		const target = resolveUltraVncTarget({ ipAddress, computerName, serial })
		if (!target) return null

		const label = `UltraVNC (${target.host})`

		return (
			<Button
				type="button"
				color="orange"
				size="content"
				buttonSize="medium"
				text="UltraVNC"
				aria-label={`Conectar por UltraVNC a ${target.host}`}
				title={`Descargar acceso rápido ${label}`}
				icon={<ScreenShare className="h-4 w-4" aria-hidden="true" />}
				onClick={() => {
					downloadUltraVncFile({ ipAddress, computerName, serial })
				}}
			/>
		)
	}
)

UltraVncConnectButton.displayName = 'UltraVncConnectButton'
