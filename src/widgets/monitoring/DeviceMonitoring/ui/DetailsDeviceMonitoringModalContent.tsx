import { lazy } from 'react'
import { hierarchyLevelTranslations } from '@/entities/employee/unidad/infra/ui/hierarchyLevelTranslations'
import type { LocationDto } from '@/entities/locations/locations/domain/dto/Location.dto'
import type { EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'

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

interface DetailsDeviceMonitoringModalContentProps {
	computerName: string
	employee: EmployeeDto | null
	timeline: {
		lastSuccessLabel: string
		lastFailedLabel: string
		lastScanLabel: string
	}
	location: LocationDto
	ipAddress: string | null
}
const ICON_CLASS = 'h-5 w-5'

export const DetailsDeviceMonitoringModalContent = ({
	computerName,
	employee,
	timeline,
	location,
	ipAddress
}: DetailsDeviceMonitoringModalContentProps) => {
	const unidadOrganizativaChain = employee?.unidad?.full_chain?.levels
		? employee.unidad.full_chain.levels
		: null
	return (
		<DetailModalContent>
			{/* --- Tarjeta de Resumen --- */}
			<CardDetail
				title="Resumen del Monitoreo"
				icon={<Icon name="info" className={ICON_CLASS} />}
			>
				<DetailItem label="Nombre de Equipo" value={computerName} />
				<DetailItem label="Dirección IP" value={ipAddress} />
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
			{/* --- Tarjeta de Usuario --- */}
			{employee && (
				<CardDetail
					title="Usuario Asignado"
					icon={<Icon name="user" className={ICON_CLASS} />}
				>
					<DetailItem label="Usuario" value={employee.userName} />
					<DetailItem label="Nombre" value={`${employee.name} ${employee.lastName}`} />
					{employee.email && <DetailItem label="Email" value={employee.email} />}
					<DetailItem label="Unidad Específica" value={employee?.unidad?.name || 'N/A'} />
					{employee.cargo && <DetailItem label="Cargo" value={employee.cargo?.name} />}
					{unidadOrganizativaChain &&
						unidadOrganizativaChain.length > 0 &&
						unidadOrganizativaChain.map((level, index) => {
							const levelNum = index + 1
							const levelName = hierarchyLevelTranslations[levelNum]
							const label = `Jerarquía Nivel ${levelNum}${levelName ? ` (${levelName})` : ''}`

							return (
								<DetailItem key={`${level}-${index}`} label={label} value={level} />
							)
						})}
				</CardDetail>
			)}
			{/* --- Tarjeta de Ubicación --- */}
			{location && (
				<CardDetail title="Ubicación" icon={<Icon name="mapPin" className={ICON_CLASS} />}>
					<DetailItem label="Región" value={location?.site?.city?.state?.region?.name} />
					<DetailItem label="Estado" value={location?.site?.city?.state?.name} />
					<DetailItem label="Ciudad" value={location?.site?.city?.name} />
					<DetailItem label="Sitio" value={location.site?.name} />
					<DetailItem label="Ubicación Detallada" value={location.name} />
				</CardDetail>
			)}
		</DetailModalContent>
	)
}
