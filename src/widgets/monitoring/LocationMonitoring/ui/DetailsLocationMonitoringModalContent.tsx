import { lazy } from 'react'
import type { SiteDto } from '@/entities/locations/site/domain/dto/Site.dto'

const Icon = lazy(() => import('@/shared/ui/icon/Icon').then(m => ({ default: m.Icon })))

const DetailModalContent = lazy(() =>
	import('@/shared/ui/DescriptionList/DetailModalContent').then(m => ({
		default: m.DetailModalContent
	}))
)
const DetailItem = lazy(() =>
	import('@/shared/ui/DescriptionList/DetailItem').then(m => ({ default: m.DetailItem }))
)
const CardDetail = lazy(() =>
	import('@/shared/ui/DescriptionList/CardDetail').then(m => ({ default: m.CardDetail }))
)

const ICON_CLASS = 'h-5 w-5'

interface DetailsLocationMonitoringModalContentProps {
	name: string
	timeline: {
		lastSuccessLabel: string
		lastFailedLabel: string
		lastScanLabel: string
	}
	site: SiteDto
	subnet: string | null
}

export const DetailsLocationMonitoringModalContent = ({
	name,
	timeline,
	site,
	subnet
}: DetailsLocationMonitoringModalContentProps) => {
	return (
		<DetailModalContent>
			{/* --- Tarjeta de Resumen --- */}
			<CardDetail
				title="Resumen del Monitoreo"
				icon={<Icon name="info" className={ICON_CLASS} />}
			>
				<DetailItem label="Nombre de Sitio" value={name} />
				<DetailItem label="Subnet" value={subnet} />
			</CardDetail>
			{/* --- Tarjeta de Cronología --- */}
			<CardDetail
				title="Cronología de Conexión"
				icon={<Icon name="history" className={ICON_CLASS} />}
			>
				<DetailItem label="Última Conexión Exitosa" value={timeline.lastSuccessLabel} />
				<DetailItem label="Último Fallo de Conexión" value={timeline.lastFailedLabel} />
				<DetailItem label="Último Escaneo de Red" value={timeline.lastScanLabel} />
			</CardDetail>
			{/* --- Tarjeta de Ubicación --- */}
			{location && (
				<CardDetail title="Ubicación" icon={<Icon name="mapPin" className={ICON_CLASS} />}>
					<DetailItem label="Región" value={site?.city?.state?.region?.name} />
					<DetailItem label="Estado" value={site?.city?.state?.name} />
					<DetailItem label="Ciudad" value={site?.city?.name} />
					<DetailItem label="Sitio" value={site?.name} />
					<DetailItem label="Ubicación Detallada" value={name} />
				</CardDetail>
			)}
		</DetailModalContent>
	)
}
