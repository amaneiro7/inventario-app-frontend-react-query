import type { IconName } from '@/shared/ui/icon/Icon'

export const groupConfigs: Record<
	string,
	{ title: string; description: string; iconName: IconName }
> = {
	security: {
		title: 'Seguridad',
		description: 'Configuraciones de seguridad y autenticación',
		iconName: 'shield'
	},
	security_compliance: {
		title: 'Cumplimiento y Antivirus',
		description: 'Reglas de control de antivirus y tareas automáticas de seguridad',
		iconName: 'shieldAlert'
	},
	location_monitoring: {
		title: 'Monitoreo de Ubicación',
		description: 'Configuraciones para el seguimiento de ubicación',
		iconName: 'mapPin'
	},
	device_monitoring: {
		title: 'Monitoreo de Dispositivos',
		description: 'Configuraciones para el seguimiento de dispositivos',
		iconName: 'smartphone'
	}
}
